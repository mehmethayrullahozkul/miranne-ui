import { useEffect, useState } from 'react';
import { useRuntime } from '../../context/RuntimeContext';
import { useToast } from '../../context/ToastContext';
import type { User } from '../../models';
import { errorText, useLoad } from './adminHooks';
import { Loaded } from './adminUi';

const SEARCH_DELAY_MS = 300;
const MIN_KEYWORD = 2;

/** "Yalnızca seçtiğim üyeler" kuponunun üye listesi: ara, ekle, çıkar. */
export function CouponMembers({ couponId }: { couponId: string }) {
  const { services: { admin } } = useRuntime();
  const showToast = useToast();
  const [keyword, setKeyword] = useState('');
  const [found, setFound] = useState<User[] | null>(null);
  const [busy, setBusy] = useState(false);
  const state = useLoad(async () => Promise.all((await admin.getCouponAssignments(couponId)).map((item) => admin.getUser(item.userId))), [admin, couponId]);

  useEffect(() => {
    const term = keyword.trim();
    if (term.length < MIN_KEYWORD) { setFound(null); return; }
    let active = true;
    const timer = window.setTimeout(() => {
      admin.searchUsers({ keyword: term, role: 'CUSTOMER', size: 8 })
        .then((result) => { if (active) setFound(result.content); })
        .catch((caught) => { if (active) showToast(errorText(caught), { tone: 'error' }); });
    }, SEARCH_DELAY_MS);
    return () => { active = false; window.clearTimeout(timer); };
  }, [admin, keyword, showToast]);

  const change = async (action: () => Promise<void>, done: string) => {
    setBusy(true);
    try { await action(); await state.reload(); showToast(done); }
    catch (caught) { showToast(errorText(caught), { tone: 'error' }); }
    finally { setBusy(false); }
  };
  const person = ({ firstName, lastName, email }: User) => <span>{firstName} {lastName}<small>{email}</small></span>;

  return (
    <Loaded {...state}>
      {(members) => {
        const candidates = found?.filter((user) => !members.some((member) => member.id === user.id));
        return (
          <>
            {members.length
              ? <ul className="admin-lines">{members.map((user) => <li key={user.id}>{person(user)}<button type="button" className="text-link danger" aria-label={`${user.firstName} ${user.lastName} adlı üyeyi çıkar`} disabled={busy} onClick={() => void change(() => admin.revokeCoupon(couponId, user.id), 'Üye çıkarıldı')}>Çıkar</button></li>)}</ul>
              : <p className="admin-note">Henüz üye seçmediniz; bu kuponu kimse kullanamaz.</p>}
            <div className="form-field">
              <label htmlFor="member-search">Üye ekle</label>
              <input id="member-search" type="search" autoComplete="off" placeholder="Ad, e-posta veya telefon" value={keyword} onChange={(event) => setKeyword(event.target.value)} />
            </div>
            <div aria-live="polite">
              {candidates && (candidates.length
                ? <ul className="admin-lines">{candidates.map((user) => <li key={user.id}>{person(user)}<button type="button" className="text-link" aria-label={`${user.firstName} ${user.lastName} adlı üyeyi ekle`} disabled={busy} onClick={() => void change(() => admin.assignCoupon(couponId, [user.id]), 'Üye eklendi')}>Ekle</button></li>)}</ul>
                : <p className="admin-note">Eklenecek üye bulunamadı.</p>)}
            </div>
          </>
        );
      }}
    </Loaded>
  );
}
