import { useState, type FormEvent } from 'react';
import { useStore } from '../../store';
import { DisguiseFrame } from '../DisguiseFrame';
import { SosButton } from '../SosButton';
import { useUnlock } from '../useDisguise';

const TXT = {
  en: {
    title: 'My tasks',
    left: 'left today',
    add: 'Add',
    placeholder: 'Add a task…',
    done: 'Done',
    tasks: [
      'Finish maths homework, chapter 4',
      'Read biology notes',
      'Buy two exercise books',
      'Help mum make injera',
      'Practise 10 English words',
    ],
  },
  am: {
    title: 'የእኔ ሥራዎች',
    left: 'ለዛሬ የቀሩ',
    add: 'ጨምር',
    placeholder: 'ሥራ ጨምሪ…',
    done: 'የተጠናቀቁ',
    tasks: [
      'የሂሳብ የቤት ሥራ ምዕራፍ 4 መጨረስ',
      'የባዮሎጂ ማስታወሻ ማንበብ',
      'ሁለት ደብተር መግዛት',
      'እናቴን እንጀራ በመጋገር ማገዝ',
      '10 የእንግሊዝኛ ቃላት መለማመድ',
    ],
  },
};

interface Task {
  id: number;
  text: string;
  done: boolean;
}

let nextId = 100;

export function TodoHome() {
  const { lang } = useStore();
  const x = TXT[lang];
  const tryUnlock = useUnlock();
  const [tasks, setTasks] = useState<Task[]>(() => x.tasks.map((text, i) => ({ id: i, text, done: i === 2 })));
  const [draft, setDraft] = useState('');

  const add = (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setDraft('');
    if (tryUnlock(text)) return;
    setTasks((ts) => [{ id: nextId++, text, done: false }, ...ts]);
  };

  const toggle = (id: number) => setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  const open = tasks.filter((t) => !t.done);
  const done = tasks.filter((t) => t.done);

  return (
    <DisguiseFrame title={x.title} subtitle={`${open.length} ${x.left}`}>
      <form className="row" onSubmit={add}>
        <input className="input" value={draft} placeholder={x.placeholder} onChange={(e) => setDraft(e.target.value)} />
        <button type="submit" className="btn dg-btn">
          {x.add}
        </button>
      </form>

      <section className="card">
        <ul className="tasks">
          {open.map((task) => (
            <li key={task.id}>
              <label>
                <input type="checkbox" checked={false} onChange={() => toggle(task.id)} />
                {task.text}
              </label>
            </li>
          ))}
        </ul>
      </section>

      {done.length > 0 && (
        <section className="card">
          <h3 className="list-title muted">{x.done}</h3>
          <ul className="tasks done">
            {done.map((task) => (
              <li key={task.id}>
                <label>
                  <input type="checkbox" checked onChange={() => toggle(task.id)} />
                  {task.text}
                </label>
              </li>
            ))}
          </ul>
        </section>
      )}

      <SosButton icon="↗" />
    </DisguiseFrame>
  );
}
