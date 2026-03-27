export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET');

  const token = process.env.NOTION_TOKEN;
  const dbId  = process.env.NOTION_DB_ID;

  try {
    const response = await fetch(`https://api.notion.com/v1/databases/${dbId}/query`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Notion-Version': '2022-06-28',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ page_size: 100 }),
    });

    const data = await response.json();

    const services = data.results
      .map(page => {
        const props = page.properties;

        const name   = props['이름']?.title?.[0]?.plain_text ?? '';
        const status = props['상태']?.status?.name ?? '';
        const cycle  = props['결제 주기']?.select?.name ?? '';
        const amountKRW = props['결제 금액(KRW)']?.number ?? 0;

        return { name, status, cycle, amountKRW };
      })
      .filter(s => s.status === '구독 중' && s.amountKRW > 0);

    res.status(200).json(services);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
