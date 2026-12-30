import { useEffect, useRef } from 'react';
import type { Address } from '../models';
import { AddressForm } from './AddressForm';

/** Ödeme sayfasından ayrılmadan adres ekleme penceresi. */
export function AddressDialog({ onSaved, onClose }: { onSaved: (address: Address) => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (!dialog.current?.open) dialog.current?.showModal(); }, []);
  const close = () => dialog.current?.close();
  return (
    <dialog className="code-dialog address-dialog" ref={dialog} aria-labelledby="address-dialog-title" onClose={onClose}>
      <h2 id="address-dialog-title">Yeni adres</h2>
      <AddressForm onSaved={(address) => { onSaved(address); close(); }} onCancel={close} />
    </dialog>
  );
}
