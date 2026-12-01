begin;
create function public.talent_assign_training_trainer(p_actor uuid,p_company text,p_group text,p_trainer text,p_notes text)
returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
declare
 ctx jsonb; g talent.training_groups; tr talent.profiles; change jsonb; assigned_at timestamptz:=now();
begin
 ctx:=public.talent_org_context(p_actor,p_company);
 if not coalesce(ctx->>'role' in ('ADMIN','JEFE_FORMACION','COORDINADOR_FORMACION') and ctx->'allowedModules' ? 'FORMACION',false) then raise insufficient_privilege; end if;
 select * into strict g from talent.training_groups where company_id=p_company and id=p_group and archived_at is null for update;
 if ctx->>'role'='COORDINADOR_FORMACION' and g.coordinator_id is distinct from (ctx->>'id') and not coalesce(ctx->'scope' ? g.campaign_id,false) then raise insufficient_privilege; end if;
 select * into tr from talent.profiles p where p.company_id=p_company and p.id=p_trainer and p.role='FORMADOR' and p.enabled and p.status='ACTIVO' and p.archived_at is null
 and exists(select 1 from talent.user_modules m where m.company_id=p_company and m.user_id=p.id and m.module='FORMACION' and m.archived_at is null);
 if not found then raise exception 'TRAINER_NOT_AVAILABLE'; end if;
 if g.trainer_id is distinct from tr.id then
  if g.trainer_id is not null and ctx->>'role'<>'ADMIN' then raise insufficient_privilege; end if;
  change:=jsonb_build_object('id',gen_random_uuid()::text,'action',case when g.trainer_id is null then 'ASIGNACION_FORMADOR' else 'REASIGNACION_FORMADOR' end,
   'previousTrainerId',g.trainer_id,'trainerId',tr.id,'trainerName',tr.display_name,'notes',coalesce(p_notes,''),'at',assigned_at,'by',ctx->>'id','byName',ctx->>'name');
  update talent.training_groups set trainer_id=tr.id,trainer_assignment_notes=coalesce(p_notes,''),trainer_assigned_at=assigned_at,trainer_assigned_by=ctx->>'id',
   status=case when status='PENDIENTE_ASIGNACION' then 'PROGRAMADA' else status end where company_id=p_company and id=g.id returning * into g;
  insert into talent.contract_events(company_id,id,group_id,stream,actor_id,occurred_at,action,description,event_metadata)
   values(p_company,change->>'id',g.id,'group',ctx->>'id',assigned_at,change->>'action',p_notes,change);
  insert into talent.contract_events(company_id,id,user_id,stream,actor_id,occurred_at,action,event_metadata)
   values(p_company,gen_random_uuid()::text,ctx->>'id','audit',ctx->>'id',assigned_at,case when change->>'previousTrainerId' is null then 'TRAINER_ASSIGNED' else 'TRAINER_REASSIGNED' end,
   change||jsonb_build_object('entityId',g.id,'entityType','training','module','FORMACION','actorUid',ctx->>'id'));
 end if;
 return jsonb_build_object('ok',true,'alreadyAssigned',change is null,'training',jsonb_build_object('id',g.id,'trainerId',tr.id,'trainerName',tr.display_name,'trainerEmail',tr.username,'trainerAssignmentNotes',g.trainer_assignment_notes,'trainerAssignedAt',g.trainer_assigned_at,'trainerAssignedBy',g.trainer_assigned_by,'status',g.status));
end $$;
revoke all on function public.talent_assign_training_trainer(uuid,text,text,text,text) from public,anon,authenticated;
grant execute on function public.talent_assign_training_trainer(uuid,text,text,text,text) to service_role;
commit;
