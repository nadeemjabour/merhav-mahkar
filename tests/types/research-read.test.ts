import type {ResearchReadState, StoredTask, TaskReadRecord} from '../../contracts/research-read';
import {listProjects, taskRecord} from '../../app/research-read.cjs';

const state: ResearchReadState = {
  papers:[{id:'p',title:'מחקר بحث Research',legacyExtension:{keep:true}}],
  unknownCollection:[{keep:'stored'}]
};
const task: StoredTask = {id:'t',paperId:'p',legacyExtension:['keep']};
const output: TaskReadRecord = taskRecord(task,state);
const name: string = listProjects(state)[0]!.name;
const deadline: string | null = output.due_date;
void name; void deadline;

// @ts-expect-error Read boundaries cannot mutate stored IDs.
task.id = 'replacement';
// @ts-expect-error A task must retain its existing identity.
const missingId: StoredTask = {title:'missing'};
// @ts-expect-error Nullable existing output must not be declared always present.
const requiredDeadline: string = output.due_date;
void missingId; void requiredDeadline;
