export const exportToCSV = (data, filename = 'transactions.csv') => {
  if (!data || data.length === 0) return;

  const headers = ['Date', 'User', 'Category', 'Amount', 'Status', 'Note'];
  const rows = data.map((tx) => [
    new Date(tx.date).toLocaleDateString(),
    tx.user_id,
    tx.category,
    tx.amount.toFixed(2),
    tx.status,
    tx.note || '',
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map((cell) => `"${cell}"`).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const exportToJSON = (data, filename = 'transactions.json') => {
  if (!data || data.length === 0) return;
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
