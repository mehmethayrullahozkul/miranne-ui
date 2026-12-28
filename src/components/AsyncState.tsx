import { useApp } from '../hooks/useApp';
import { content } from '../content/storefrontContent';
import { BeadString } from './BeadString';
import { PrimaryButton } from './PrimaryButton';

/** index.html aynı görünümü boncuk animasyonuyla çizer; burada animasyon baştan başlamaz. */
export function LoadingView() {
  return <main className="state-page" aria-busy="true"><BeadString text={content.brandName} /><p>{content.common.loading}</p></main>;
}

export function ErrorView() {
  const { data, error, retryBootstrap } = useApp();
  const copy = data?.content.common ?? content.common;
  return <main className="state-page"><h1>{copy.errorTitle}</h1>{error && <p role="alert">{error}</p>}<PrimaryButton fullWidth={false} onClick={() => void retryBootstrap()}>{copy.retry}</PrimaryButton></main>;
}
