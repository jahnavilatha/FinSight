export const callAgent = async (metrics: any[], task?: string) => {
  const res = await fetch('http://localhost:4000/api/agent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ metrics, task }),
  });
  return res.json();
};