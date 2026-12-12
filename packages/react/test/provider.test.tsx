import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useLocale } from 'react-aria-components';
import en from '../messages/en.json';
import { AlertDialog, Dialog, Form, Link, OzProvider, Switch, TextField, builtInWords, enMessages, useOzMessages, type OzMessages } from '../src/index.js';

const fr: OzMessages = {
  optional: '(facultatif)', close: 'Fermer', cancel: 'Annuler', errorSummaryTitle: 'Il y a un problème',
  opensInNewTab: '(nouvel onglet)', on: 'Activé', off: 'Désactivé',
};

describe('Built-in words: one list', () => {
  const sources = import.meta.glob('../src/**/*.tsx', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
  const code = Object.entries(sources).filter(([p]) => !p.includes('.stories.') && !p.includes('/provider/')).map(([, s]) => s).join('\n');

  it('en.json, the OzMessages type and builtInWords list the same words', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(builtInWords).sort());
    expect(enMessages).toEqual(en);
    for (const [key, info] of Object.entries(builtInWords)) expect(info.usedBy, key).not.toBe('');
  });

  it('every word is used by a component', () => {
    const unused = Object.keys(en).filter((key) => !new RegExp(`messages\\.${key}\\b|\\b${key}: \\w+Text\\b`).test(code));
    expect(unused).toEqual([]);
  });

  it('no component types a built-in word in English', () => {
    const typed = Object.values(en).filter((word) => code.includes(`'${word}'`) || code.includes(`> ${word}<`));
    expect(typed).toEqual([]);
  });
});

describe('Without OzProvider', () => {
  it('everything is English, as before', () => {
    render(<><TextField label="Email" /><Switch controlState="displayOnly" defaultSelected>Alerts</Switch><Link href="https://dowlsoft.com" target="_blank">dowlsoft.com</Link></>);
    expect(screen.getByText('(optional)')).toBeTruthy();
    expect(screen.getByText('On')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'dowlsoft.com (opens in new tab)' })).toBeTruthy();
  });
});

describe('OzProvider', () => {
  it('supplies every built-in word in the app’s language', async () => {
    render(
      <OzProvider locale="fr-FR" messages={fr}>
        <TextField label="E-mail" />
        <Switch controlState="displayOnly">Alertes</Switch>
        <Link href="https://dowlsoft.com" target="_blank">dowlsoft.com</Link>
      </OzProvider>,
    );
    expect(screen.getByText('(facultatif)')).toBeTruthy();
    expect(screen.getByText('Désactivé')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'dowlsoft.com (nouvel onglet)' })).toBeTruthy();
  });

  it('names the dialog close button', () => {
    render(<OzProvider messages={fr}><Dialog isOpen title="Adresse">Contenu</Dialog></OzProvider>);
    expect(screen.getByRole('button', { name: 'Fermer' })).toBeTruthy();
  });

  it('translates the alert dialog’s cancel button and the error summary', async () => {
    const { rerender } = render(<OzProvider messages={fr}><AlertDialog isOpen title="Supprimer ?" confirmLabel="Supprimer le projet" onConfirm={() => {}}>Définitif.</AlertDialog></OzProvider>);
    expect(screen.getByRole('button', { name: 'Annuler' })).toBeTruthy();
    rerender(<OzProvider messages={fr}><Form errorSummary errors={{ email: 'Saisissez une adresse' }}><TextField label="E-mail" name="email" isRequired /><button type="submit">Envoyer</button></Form></OzProvider>);
    await userEvent.click(screen.getByRole('button', { name: 'Envoyer' }));
    expect(screen.getByText('Il y a un problème')).toBeTruthy();
  });

  it('a component prop wins over the provider', () => {
    render(<OzProvider messages={fr}><Dialog isOpen title="Adresse" closeLabel="Fermer la fenêtre">Contenu</Dialog></OzProvider>);
    expect(screen.getByRole('button', { name: 'Fermer la fenêtre' })).toBeTruthy();
  });

  it('a missing or empty word falls back to the provider around it, then English', () => {
    render(
      <OzProvider messages={{ close: 'Fermer' }}>
        <OzProvider messages={{ optional: '(facultatif)', close: '' }}>
          <TextField label="E-mail" />
          <Dialog isOpen title="Adresse">Contenu</Dialog>
          <Switch controlState="displayOnly">Alertes</Switch>
        </OzProvider>
      </OzProvider>,
    );
    expect(screen.getByText('(facultatif)')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Fermer' })).toBeTruthy();
    expect(screen.getByText('Off')).toBeTruthy();
  });

  it('passes the locale to React Aria and shares the words through useOzMessages', () => {
    function Probe() { const { locale, direction } = useLocale(); const m = useOzMessages(); return <p>{`${locale} ${direction} ${m.optional}`}</p>; }
    render(<OzProvider locale="ar-EG" messages={{ optional: '(اختياري)' }}><Probe /></OzProvider>);
    expect(screen.getByText('ar-EG rtl (اختياري)')).toBeTruthy();
  });

  it('connects Link to the app’s router when given navigate', async () => {
    const navigate = vi.fn();
    render(<OzProvider navigate={navigate}><Link href="/orders">Orders</Link></OzProvider>);
    await userEvent.click(screen.getByRole('link', { name: 'Orders' }));
    expect(navigate).toHaveBeenCalledWith('/orders', undefined);
  });
});
