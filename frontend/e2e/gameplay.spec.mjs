import {test, expect} from '@playwright/test';
import {mkdir,stat} from 'node:fs/promises';

test('two players complete a round against Spring Boot',async({browser,baseURL},testInfo)=>{
  const viewport={width:1440,height:900};
  const host=await browser.newContext({baseURL,viewport,recordVideo:{dir:testInfo.outputPath('capture'),size:viewport}});
  const guest=await browser.newContext({baseURL,viewport});
  const a=await host.newPage(), b=await guest.newPage();
  const video=a.video(), errors=[];
  for(const page of [a,b]) page.on('pageerror',e=>errors.push(e.message));
  const answers=[];
  a.on('websocket',socket=>socket.on('framereceived',({payload})=>{
    const raw=String(payload).replaceAll('\r','');
    const body=raw.split('\n\n').slice(1).join('\n\n').split('\0')[0];
    if(!body)return;
    try {
      const event=JSON.parse(body);
      if(event.type==='round_info')answers.push(...event.additionalData.round.champions.map(c=>c.name));
    } catch { /* STOMP also sends connection frames. */ }
  }));
  const room='The Rift';
  try{
    await a.goto('/');
    await a.getByLabel('Your name').pressSequentially('Agustín',{delay:75});
    await a.getByLabel('Room name').pressSequentially(room,{delay:70});
    await a.locator('form').getByRole('button',{name:'Create room'}).click();
    await expect(a.getByText('Online',{exact:true})).toBeVisible();
    await b.goto('/');
    await b.getByLabel('Your name').fill('Luna');
    await b.getByRole('button',{name:/The Rift.*in room/}).click();
    await b.getByRole('button',{name:'Join room'}).click();
    await expect(b.getByText('Online',{exact:true})).toBeVisible();
    await expect(a.locator('.roster')).toContainText('Luna');
    await b.getByLabel('Your message').fill('Ready to play?');
    await b.getByRole('button',{name:'Send'}).click();
    await expect(a.getByRole('log')).toContainText('Luna · Ready to play?');
    await a.getByRole('button',{name:'Start round'}).click();
    const heading=a.locator('.arena h2');
    await expect(heading).toHaveText('Champion 1 of 10',{timeout:90000});
    await expect(b.locator('.arena h2')).toHaveText('Champion 1 of 10');
    for(const page of [a,b]){
      const portrait=page.getByRole('img',{name:'Pixelated champion portrait'});
      await expect(portrait).toHaveAttribute('width','8');
      await expect(portrait).toHaveAttribute('height','8');
      await expect(portrait).toHaveAttribute('data-ready','true');
      await expect(portrait).toHaveCSS('image-rendering','pixelated');
      await expect(page.locator('html')).toHaveAttribute('lang','en');
    }
    for (const [index, key] of ['Q','W','E','R'].entries()) {
      for (const page of [a,b]) {
        const icon = page.getByRole('img', {name: 'Pixelated '+key+' ability'});
        await expect(icon).toHaveAttribute('data-ready', 'true');
        await expect(icon).toHaveAttribute('width', '8');
        await expect(icon).toHaveAttribute('height', '8');
        await expect(icon).toHaveCSS('image-rendering','pixelated');
        await expect(page.locator('.spells canvas')).toHaveCount(index+1);
      }
    }
    for(let n=1;n<=10;n++){
      await expect(heading).toHaveText('Champion '+n+' of 10');
      await expect(b.locator('.arena h2')).toHaveText('Champion '+n+' of 10');
      const player=n%2?a:b;
      expect(answers).toHaveLength(10);
      const answer=answers[n-1];
      await player.getByLabel('Your guess or message').pressSequentially(answer,{delay:100});
      await player.getByRole('button',{name:'Send'}).click();
      await expect(a.getByRole('log')).toContainText('guessed correctly: '+answer+'.');
      await expect(b.getByRole('log')).toContainText('guessed correctly: '+answer+'.');
    }
    for(const page of [a,b]){
      await expect(page.getByRole('heading',{name:'Round results'})).toBeVisible();
      await expect(page.locator('.roster .row').filter({hasText:'Agustín'})).toContainText('5 pts');
      await expect(page.locator('.roster .row').filter({hasText:'Luna'})).toContainText('5 pts');
    }
    expect(errors).toEqual([]);
    // Hold the result on screen at the end of the recording.
    await new Promise(resolve=>setTimeout(resolve,2000));
  } finally {await guest.close();await host.close();}
  await mkdir('../demo',{recursive:true});
  const destination='../demo/GuessLoL-gameplay.webm';
  await video.saveAs(destination);
  expect((await stat(destination)).size).toBeGreaterThan(0);
});
