// Task urgency, completion and dependency rules shared by Tasks and Gantt.
const taskFocusTones: (keyof typeof taskToneLabels)[] = ['urgent','active','ready','waiting','done'];
const taskFocusLabels: WorkspaceCatalog = {
  'משימה קודמת':['Previous task','المهمة السابقة'], 'משימה הבאה':['Next task','المهمة التالية'],
  'גלילה או החלקה למעלה ולמטה להחלפת משימה':['Scroll or swipe up and down to switch tasks','مرّر أو اسحب لأعلى ولأسفل للتنقل بين المهام'],
  'השהיית תנועת הרקע':['Pause background motion','إيقاف حركة الخلفية'],
  'פוקוס':['Focus','تركيز'], 'כל הכרטיסים':['All cards','كل البطاقات'],
  'מומלצת עכשיו':['Recommended now','المقترحة الآن'], 'משימה נבחרת':['Selected task','المهمة المختارة'],
  'פתיחת כל המשימות':['Open all tasks','فتح جميع المهام'], 'החזרה לחפיסה':['Return to deck','إعادة البطاقات إلى الحزمة'],
  'ממתינות':['Waiting','قيد الانتظار'],
  'אין כרגע משימות שאפשר להתחיל':['No tasks are ready right now','لا توجد مهام جاهزة الآن'],
  'התחלת משימה':['Start task','بدء المهمة'], 'המשך משימה':['Resume task','متابعة المهمة'],
  'פתיחת משימה':['Open task','فتح المهمة'], 'יעד היום':['Due today','موعدها اليوم'], 'ללא יעד':['No due date','بلا موعد'],
  'ממתינה לשותף':['Waiting for a collaborator','في انتظار شريك'], 'תלויה במשימה':['Depends on','تعتمد على'],
  'משימת התלות אינה זמינה':['The prerequisite is unavailable','المهمة المطلوبة غير متاحة'],
  'מאפשרת להתחיל':['Unblocks','تتيح بدء'], 'מועד היעד חל היום':['Due today','موعدها اليوم'],
  'מועד היעד עבר':['The due date has passed','انقضى الموعد'], 'סומנה כדחופה':['Marked urgent','مصنّفة كعاجلة'],
  'אפשר להמשיך מהנקודה שבה עצרת':['Ready to resume','جاهزة للمتابعة'],
  'זאת המשימה הבאה שאפשר לבצע':['Ready to work on','جاهزة للعمل عليها'],
  'הוגדרה בעדיפות גבוהה':['Marked high priority','ذات أولوية عالية'], 'המשימה הושלמה':['Completed','مكتملة'],
  'אין כרטיסים התואמים לסינון':['No cards match your filters','لا توجد بطاقات تطابق عوامل التصفية'],
  'מקרא צבעים':['Color legend','دليل الألوان'], 'דחוף':['Urgent','عاجلة'],
  'בעבודה':['In progress','قيد العمل'], 'לביצוע':['Ready','جاهزة'], 'הושלמו':['Done','مكتملة']
};

function focusText(label: string) {
  const language = document.documentElement.lang.split('-')[0];
  return taskFocusLabels[label]?.[{en:0,ar:1}[language as 'en'|'ar']!] ?? label;
}

const taskToneLabels = {urgent:'דחוף',active:'בעבודה',ready:'לביצוע',waiting:'ממתינות',done:'הושלמו'};

interface TaskFocus {
  task: WorkspaceTask;
  tone: keyof typeof taskToneLabels;
  urgency: number;
  dependency: WorkspaceTask | undefined | '';
  late: boolean;
  dueToday: boolean;
  unblocks: WorkspaceTask | null;
}
function orderTaskFocus(rows: ViewState['tasks'], allTasks: ViewState['tasks'], dateNow: string) {
  const byId = new Map(allTasks.map(task => [task.id,task]));
  const entries = rows.map<TaskFocus>(task => {
    const dependency = task.dependency && byId.get(task.dependency);
    const blocked = task.dependency && (dependency as WorkspaceTask | undefined)?.status !== 'הושלם';
    const late = Boolean(task.due && task.due < dateNow);
    const dueToday = task.due === dateNow;
    const urgency = late ? 0 : dueToday ? 1 : task.priority === 'דחופה' ? 2 : 3;
    let tone: TaskFocus['tone'] = 'ready';
    if (task.status === 'הושלם') tone = 'done';
    else if (task.status === 'ממתין לשותף' || blocked) tone = 'waiting';
    else if (urgency < 3) tone = 'urgent';
    else if (task.status === 'בעבודה') tone = 'active';
    return {task,tone,urgency,dependency,late,dueToday,unblocks:null};
  });
  const visible = new Map(entries.map(entry => [entry.task.id,entry]));
  for (const entry of entries) {
    if (entry.tone !== 'waiting' || entry.urgency === 3 || entry.task.status === 'ממתין לשותף') continue;
    // When an urgent task is blocked, rank its first actionable prerequisite in the current scope.
    const seen = new Set([entry.task.id]);
    let prerequisite = entry.dependency;
    while (prerequisite && !seen.has(prerequisite.id) && prerequisite.status !== 'ממתין לשותף') {
      seen.add(prerequisite.id);
      const parent: TaskFocus["dependency"] = prerequisite.dependency && byId.get(prerequisite.dependency);
      if (!prerequisite.dependency || (parent as WorkspaceTask | undefined)?.status === 'הושלם') {
        const candidate = visible.get(prerequisite.id);
        if (candidate && candidate.urgency > entry.urgency) {
          candidate.urgency = entry.urgency;
          candidate.tone = 'urgent';
          candidate.unblocks = entry.task;
        }
        break;
      }
      prerequisite = parent;
    }
  }
  const priorityRank = (task: WorkspaceTask) => task.priority === 'דחופה' ? 0 : task.priority === 'גבוהה' ? 1 : 2;
  return entries.sort((a,b) =>
    taskFocusTones.indexOf(a.tone) - taskFocusTones.indexOf(b.tone) ||
    a.urgency - b.urgency ||
    (a.task.due || '9999').localeCompare(b.task.due || '9999') ||
    priorityRank(a.task) - priorityRank(b.task)
  );
}
