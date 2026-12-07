import { Button } from '@/components/Button';
import { SidePanel } from '@/components/SidePanel';
import { GoogleAnswerView } from '@/components/zillow/GoogleAnswerView';
import type { GoogleAsk, ZillowProperty } from '@/types/zillow';
import { shortAddress } from '@/utils/zillow';

interface GooglePanelProps {
  googleAsk: GoogleAsk | null;
  onAsk: (property: ZillowProperty) => void;
  onClose: () => void;
}

export const GooglePanel = ({ googleAsk, onAsk, onClose }: GooglePanelProps) => (
  <SidePanel open={googleAsk !== null} title={googleAsk ? shortAddress(googleAsk.property.address) : ''} onClose={onClose}>
    {googleAsk?.answer && <GoogleAnswerView answer={googleAsk.answer} />}
    {googleAsk?.error && (
      <div className="space-y-3">
        <p role="alert" className="text-sm text-danger">
          {googleAsk.error}
        </p>
        <Button variant="secondary" size="sm" onClick={() => onAsk(googleAsk.property)}>
          Try again
        </Button>
      </div>
    )}
    {googleAsk && !googleAsk.answer && !googleAsk.error && (
      <p role="status" className="text-muted">
        Searching Google…
      </p>
    )}
  </SidePanel>
);
