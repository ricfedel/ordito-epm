// L'accesso per il passo «schermi» di nucleo check. Le credenziali vengono dall'ambiente e non stanno nel
// repository: NUCLEO_SCHERMI_UTENTE e NUCLEO_SCHERMI_PASSWORD. Senza, il passo si salta e lo dice.

export default async function accesso(page, url, come) {
  const prefisso = come ? `NUCLEO_SCHERMI_${come.toUpperCase()}_` : 'NUCLEO_SCHERMI_';
  const utente = process.env[`${prefisso}UTENTE`];
  const password = process.env[`${prefisso}PASSWORD`];
  if (!utente || !password) return false;
  const app = new URL(url).origin;
  await page.goto(new URL('/accesso', url).href);
  await page.waitForSelector('#username', { timeout: 15000 });
  await page.fill('#username', utente);
  await page.fill('#password', password);
  await page.click('button[type=submit]');
  return page
    .waitForURL((indirizzo) => indirizzo.origin === app && !indirizzo.pathname.startsWith('/accesso'), { timeout: 20000 })
    .then(() => true, () => false);
}
