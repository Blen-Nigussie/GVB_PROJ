import { Setup } from '../pages/setup/Setup';
import { useStore } from '../store';
import { CalendarHome } from './calendar/CalendarHome';
import { CurrencyHome } from './currency/CurrencyHome';
import { EqubBook } from './equb/EqubBook';
import { NotesHome } from './notes/NotesHome';
import { TodoHome } from './todo/TodoHome';

export function DisguiseHome() {
  const { disguise } = useStore();
  if (!disguise) return <Setup />;
  switch (disguise.id) {
    case 'equb':
      return <EqubBook />;
    case 'todo':
      return <TodoHome />;
    case 'notes':
      return <NotesHome />;
    case 'currency':
      return <CurrencyHome />;
    case 'calendar':
      return <CalendarHome />;
  }
}
