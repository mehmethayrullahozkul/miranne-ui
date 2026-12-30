import { useApp } from '../hooks/useApp';
import { content } from '../content/storefrontContent';
import { Icon } from './Icon';

/** Oturum sayfa açıkken sona erince görünür: sepet ve hesap bilgileri neden kayboldu, müşteri bilsin. */
export function SessionNotice() {
  const { sessionExpired, dismissSessionExpired, loginUser } = useApp();
  return (
    <div role="alert">
      {sessionExpired && (
        <div className="session-notice">
          <p>{content.common.sessionExpired}</p>
          <button type="button" className="text-link" onClick={() => void loginUser()}>{content.auth.loginAction}</button>
          <button type="button" className="icon-button" aria-label={content.common.closeNotice} onClick={dismissSessionExpired}><Icon name="close" size={18} /></button>
        </div>
      )}
    </div>
  );
}
