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

import original = require('../../compat/research-read.cjs');
import current = require('../../app/research-read.cjs');
const previousSurface: typeof original = current;
const currentSurface: typeof current = original;
void previousSurface; void currentSurface;

// @ts-expect-error The original reader requires a task identity.
original.taskRecord({title:'missing'},state);
// @ts-expect-error The active reader requires the same identity.
current.taskRecord({title:'missing'},state);
// @ts-expect-error The original reader allows a null deadline.
const previousDue: string = original.taskRecord(task,state).due_date;
// @ts-expect-error The active reader must keep that possibility.
const currentDue: string = current.taskRecord(task,state).due_date;
void previousDue; void currentDue;
