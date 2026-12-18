-- Server-side exam submission and grading.
-- Students can no longer insert arbitrary score values into exam_attempts.
-- Apply to a non-production Supabase branch first and run the regression checklist.

drop policy if exists "attempts own insert" on public.exam_attempts;

revoke insert on table public.exam_attempts from public, anon, authenticated;

create or replace function public.submit_exam_attempt(
  p_exam_id uuid,
  p_answers jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
declare
  v_student_id uuid := auth.uid();
  v_question record;
  v_correct_answer jsonb;
  v_answer jsonb;
  v_auto_score numeric := 0;
  v_total_points numeric := 0;
  v_question_count integer := 0;
  v_manual_review boolean := false;
  v_attempt_id uuid;
  v_has_key boolean;
begin
  if v_student_id is null then
    raise exception 'Authentication required';
  end if;

  if jsonb_typeof(coalesce(p_answers, '{}'::jsonb)) <> 'object' then
    raise exception 'Answers must be a JSON object';
  end if;

  if octet_length(coalesce(p_answers, '{}'::jsonb)::text) > 100000 then
    raise exception 'Answers payload is too large';
  end if;

  if not exists (
    select 1
    from public.profiles p
    where p.id = v_student_id
      and p.role = 'student'
  ) then
    raise exception 'Student account required';
  end if;

  perform 1
  from public.exams e
  where e.id = p_exam_id
    and e.is_published = true
  for share;

  if not found then
    raise exception 'Published exam not found';
  end if;

  if exists (
    select 1
    from jsonb_object_keys(coalesce(p_answers, '{}'::jsonb)) as submitted(question_id)
    where not exists (
      select 1
      from public.exam_questions q
      where q.exam_id = p_exam_id
        and q.id::text = submitted.question_id
    )
  ) then
    raise exception 'Answers contain a question that does not belong to this exam';
  end if;

  select count(*) into v_question_count
  from public.exam_questions q
  where q.exam_id = p_exam_id;

  if v_question_count = 0 then
    raise exception 'This exam has no questions';
  end if;

  for v_question in
    select q.id, q.question_type, q.points
    from public.exam_questions q
    where q.exam_id = p_exam_id
    order by q.sort_order, q.id
  loop
    v_total_points := v_total_points + v_question.points;
    v_answer := p_answers -> v_question.id::text;

    if v_question.question_type in ('mcq', 'true_false') then
      select k.correct_answer, true
      into v_correct_answer, v_has_key
      from public.exam_answer_keys k
      where k.question_id = v_question.id;

      if coalesce(v_has_key, false) then
        if v_answer is not null and v_answer = v_correct_answer then
          v_auto_score := v_auto_score + v_question.points;
        end if;
      else
        v_manual_review := true;
      end if;
    else
      -- Short-answer questions always require teacher review.
      v_manual_review := true;
    end if;
  end loop;

  insert into public.exam_attempts (
    exam_id,
    student_id,
    answers,
    score,
    total_points,
    submitted_at
  )
  values (
    p_exam_id,
    v_student_id,
    coalesce(p_answers, '{}'::jsonb),
    case when v_manual_review then null else v_auto_score end,
    v_total_points,
    now()
  )
  returning id into v_attempt_id;

  return jsonb_build_object(
    'attempt_id', v_attempt_id,
    'auto_score', v_auto_score,
    'total_points', v_total_points,
    'needs_manual_review', v_manual_review,
    'submitted_at', now()
  );
end;
$function$;

revoke all on function public.submit_exam_attempt(uuid, jsonb) from public, anon;
grant execute on function public.submit_exam_attempt(uuid, jsonb) to authenticated;
