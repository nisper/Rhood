import * as React from "react";
import { Eye, EyeOff, Send, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Textfield } from "@/components/ui/text-field";

function SupportLauncher({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [message, setMessage] = React.useState("");
  const [sent, setSent] = React.useState(false);

  function sendMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!message.trim()) return;
    setSent(true);
    setMessage("");
  }

  return (
    <div className="fixed bottom-6 right-6 z-20 flex flex-col items-end gap-3">
      {isOpen && (
        <section
          aria-label="Написать в поддержку"
          className="w-[min(360px,calc(100vw-32px))] rounded-[var(--rh-sizing-common-input-shape-border-radius)] border border-[var(--rh-theme-border-light)] bg-[var(--rh-theme-surface-bg)] p-5 shadow-[0_12px_40px_rgba(0,0,0,0.16)]"
        >
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <h2 className="rh-typography-b1-med text-[var(--rh-theme-text-neutral-primary)]">Поддержка</h2>
              <p className="rh-typography-b2 mt-1 text-[var(--rh-theme-text-neutral-secondary)]">
                Напиши, если нужна помощь со входом.
              </p>
            </div>
            <IconButton
              aria-label="Закрыть поддержку"
              appearance="ghost"
              icon={<X aria-hidden="true" />}
              size="sm"
              onClick={onClose}
            />
          </div>
          {sent ? (
            <p className="rh-typography-b2 text-[var(--rh-theme-text-success)]" role="status">
              Сообщение отправлено. Мы скоро ответим.
            </p>
          ) : (
            <form className="grid gap-3" onSubmit={sendMessage}>
              <label className="rh-typography-b2-med text-[var(--rh-theme-text-neutral-primary)]" htmlFor="support-message">
                Сообщение
              </label>
              <textarea
                className="rh-typography-b2 min-h-24 resize-y rounded-[var(--rh-sizing-common-input-shape-border-radius)] border border-[var(--rh-theme-border-light)] bg-[var(--rh-theme-surface-bg)] px-3 py-2 text-[var(--rh-theme-text-neutral-primary)] outline-none placeholder:text-[var(--rh-theme-text-neutral-secondary)] focus:border-[var(--rh-theme-border-focus)]"
                id="support-message"
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Опиши, что случилось"
                required
                value={message}
              />
              <Button appearance="primary" className="w-full" endIcon={false} size="md" startIcon={<Send aria-hidden="true" />} type="submit">
                Отправить
              </Button>
            </form>
          )}
        </section>
      )}
    </div>
  );
}

function LoginScreen() {
  const [showPassword, setShowPassword] = React.useState(false);
  const [supportOpen, setSupportOpen] = React.useState(false);
  const [notice, setNotice] = React.useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setNotice(data.get("login") && data.get("password") ? "Вход в прототипе не подключён." : "Укажи логин и пароль.");
  }

  return (
    <main className="relative isolate min-h-svh overflow-hidden text-[var(--rh-theme-text-neutral-primary)]">
      <img alt="" aria-hidden="true" className="absolute inset-0 -z-10 size-full object-cover object-center" src="/Rhood/assets/login-background.webp" />
      <div className="relative mx-auto flex min-h-svh w-full max-w-[960px] flex-col items-center justify-center gap-8 px-4 py-10 md:flex-row md:justify-between md:gap-10 md:px-0">
        <img alt="Rhood" className="h-[52px] w-auto brightness-0 invert" src="/Rhood/assets/login-rhood-logo.svg" />
        <section className="w-full max-w-[380px] rounded-[var(--rh-sizing-common-input-shape-border-radius)] bg-[var(--rh-theme-surface-bg)] p-7">
          <h1 className="rh-typography-h3 mb-6 text-center">Вход</h1>
          <form className="grid gap-2" onSubmit={handleSubmit}>
            <label className="sr-only" htmlFor="login-name">Логин</label>
            <Textfield appearance="neutral" aria-required="true" autoComplete="username" id="login-name" name="login" placeholder="Логин" size="lg" />
            <div className="relative">
              <label className="sr-only" htmlFor="login-password">Пароль</label>
              <Textfield appearance="neutral" aria-required="true" autoComplete="current-password" id="login-password" name="password" placeholder="Пароль" size="lg" type={showPassword ? "text" : "password"} />
              <span className="absolute right-2 top-1/2 -translate-y-1/2">
                <IconButton aria-label={showPassword ? "Скрыть пароль" : "Показать пароль"} appearance="ghost" icon={showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />} onClick={() => setShowPassword((shown) => !shown)} size="xsm" />
              </span>
            </div>
            <Button appearance="primary" className="mt-2 w-full" endIcon={false} size="md" startIcon={false} style={{ "--rh-theme-fill-brand": "#80613f", "--rh-theme-fill-brand-hover": "#705334" } as React.CSSProperties} type="submit">Войти</Button>
            <button className="mt-2 cursor-pointer text-center text-sm text-[#80613f] hover:underline" onClick={() => setSupportOpen(true)} type="button">Помощь со входом</button>
            {notice && <p className="rh-typography-b2 mt-2 text-center text-[var(--rh-theme-text-neutral-secondary)]" role="status">{notice}</p>}
          </form>
        </section>
      </div>
      <SupportLauncher isOpen={supportOpen} onClose={() => setSupportOpen(false)} />
    </main>
  );
}

export { LoginScreen };
