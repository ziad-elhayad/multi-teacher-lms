'use client';

import * as React from 'react';

type DropdownMenuContextValue = {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
};

const DropdownMenuContext = React.createContext<DropdownMenuContextValue | null>(null);

export function DropdownMenu({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);

  return (
    <DropdownMenuContext.Provider value={{ open, setOpen }}>
      <div className="relative">{children}</div>
    </DropdownMenuContext.Provider>
  );
}

export function DropdownMenuTrigger({ children, asChild }: { children: React.ReactNode; asChild?: boolean }) {
  const ctx = React.useContext(DropdownMenuContext);
  if (!ctx) return null;

  if (asChild) {
    return <div onClick={() => ctx.setOpen((prev) => !prev)}>{children}</div>;
  }

  return <button onClick={() => ctx.setOpen((prev) => !prev)}>{children}</button>;
}

export function DropdownMenuContent({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const ctx = React.useContext(DropdownMenuContext);
  if (!ctx || !ctx.open) return null;

  return (
    <div className={`absolute right-0 z-50 mt-2 w-48 rounded-lg border border-gray-200 bg-white p-2 shadow-lg ${className}`.trim()}>
      {children}
    </div>
  );
}

export function DropdownMenuItem({ children, onClick, className = '' }: { children: React.ReactNode; onClick?: () => void; className?: string }) {
  const ctx = React.useContext(DropdownMenuContext);
  return (
    <button
      className={`flex w-full items-center rounded-md px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 ${className}`.trim()}
      onClick={() => {
        onClick?.();
        ctx?.setOpen(false);
      }}
    >
      {children}
    </button>
  );
}

export function DropdownMenuSeparator() {
  return <div className="my-1 h-px bg-gray-200" />;
}
