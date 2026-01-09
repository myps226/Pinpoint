
import { Pin } from '../types';

export const exportPinsToCSV = (projectTitle: string, pins: Pin[]) => {
  if (pins.length === 0) {
    alert("No pins to export!");
    return;
  }

  const headers = ['ID', 'Emoji', 'X_Percent', 'Y_Percent', 'Notes', 'Last_Updated'];
  const rows = pins.map(pin => [
    pin.id,
    pin.emoji,
    pin.xPercent.toFixed(4),
    pin.yPercent.toFixed(4),
    `"${(pin.note?.text || '').replace(/"/g, '""')}"`,
    pin.note?.updatedAt ? new Date(pin.note.updatedAt).toISOString() : ''
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(r => r.join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${projectTitle.replace(/\s+/g, '_')}_pins.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
