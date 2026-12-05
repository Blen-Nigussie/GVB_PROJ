import type { Dict } from '../../i18n';

export interface Shortcut {
  icon: string;
  label: string;
  sub: string;
  to: string;
  tone: string;
}

export function shortcuts(t: Dict, hasCode: boolean): Shortcut[] {
  return [
    {
      icon: '📘',
      label: hasCode ? t.quickCode : t.quickStory,
      sub: t.tileStorySub,
      to: hasCode ? '/ehete/code' : '/ehete/story',
      tone: 'green',
    },
    { icon: '💰', label: t.quickFund, sub: t.tileFundSub, to: '/ehete/fund', tone: 'yellow' },
    { icon: '☎', label: t.quickHelp, sub: t.tileHelpSub, to: '/ehete/help', tone: 'rose' },
    { icon: '⚙', label: t.quickSettings, sub: t.tileSettingsSub, to: '/ehete/settings', tone: 'grey' },
  ];
}
