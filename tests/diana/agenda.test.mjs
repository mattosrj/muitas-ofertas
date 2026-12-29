import {permitido} from '../../supabase/functions/diana-coleta/controle.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
const repo='mattosrj/muitas-ofertas';
const nome='.github/workflows/diana-coleta.yml';
const agenda={repository_id:'1458431118',repository_owner_id:'56598989',repository:repo,ref:'refs/heads/main',workflow_ref:repo+'/'+nome+'@refs/heads/main',runner_environment:'github-hosted',event_name:'schedule'};
test('agenda aceita somente fluxo e repositório confiáveis',()=>{
  assert.ok(permitido(agenda));
  for(const key of Object.keys(agenda))assert.equal(permitido({...agenda,[key]:'invalido'}),false);
});
test('cinco horários Brasília, sem credencial administrativa na consulta',()=>{
  const y=readFileSync(nome,'utf8');
  assert.ok(y.includes("cron: '0 10,13,16,19,22 * * *'"));
  const job=y.split('  verificar:')[1];
  assert.match(job,/github.event_name == 'schedule'/);
  assert.doesNotMatch(job,/secrets\./);
  assert.match(job,/id-token: write/);
  assert.match(job,/node scripts\/diana-verificar.mjs/);
});
