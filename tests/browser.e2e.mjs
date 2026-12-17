import test from 'node:test';
import assert from 'node:assert/strict';
import pg from 'pg';
import { chromium } from 'playwright';
import { randomUUID } from 'node:crypto';
import { createAccount } from '../lib/identity.mjs';

const origin='http://127.0.0.1:3000';
const password='browser-test-password-only';
async function signIn(page,email) {
  await page.goto(origin);
  await page.getByLabel('Email',{exact:true}).fill(email);
  await page.getByLabel('Password',{exact:true}).fill(password);
  await page.getByRole('button',{name:'Sign in',exact:true}).click();
}
async function heading(page,name) {
  await page.getByRole('heading',{name,exact:true}).waitFor({state:'visible'});
}

test('administrator creates lesson, overlap is rejected, and student portal is isolated', {timeout:120000}, async()=>{
  const url=process.env.TEST_DATABASE_URL;
  assert.ok(url);assert.equal(new URL(url).pathname,'/tutorflow_test');
  const pool=new pg.Pool({connectionString:url,max:5});
  const suffix=randomUUID().slice(0,8);
  const adminEmail='admin-'+suffix+'@example.invalid';
  const studentEmail='student-'+suffix+'@example.invalid';
  const tutorName='Browser Tutor '+suffix;
  const learnerName='Browser Learner '+suffix;
  const otherName='Other Learner '+suffix;
  let browser;
  try {
    await createAccount(pool,{email:adminEmail,password,role:'admin'});
    browser=await chromium.launch();
    const context=await browser.newContext({viewport:{width:1280,height:800}});
    const page=await context.newPage();
    await page.goto(origin+'/schedule');
    await heading(page,'Sign in to your workspace');
    await signIn(page,adminEmail);
    await heading(page,'Learner pipeline');
    await page.getByRole('link',{name:'People & scheduling'}).click();
    await heading(page,'People & lessons');

    const tutorCard=page.locator('article').filter({has:page.getByRole('heading',{name:/^Tutors/})});
    await tutorCard.getByLabel('Name',{exact:true}).fill(tutorName);
    await tutorCard.getByLabel('Language',{exact:true}).selectOption('English');
    await tutorCard.getByRole('button',{name:'Add tutor'}).click();
    await tutorCard.getByText(tutorName,{exact:true}).waitFor();
    const learnerCard=page.locator('article').filter({has:page.getByRole('heading',{name:/^Students/})});
    for(const name of [learnerName,otherName]){
      await learnerCard.getByLabel('Name',{exact:true}).fill(name);
      await learnerCard.getByLabel('Language',{exact:true}).selectOption('English');
      await learnerCard.getByLabel('CEFR level').selectOption('A2');
      await learnerCard.getByRole('button',{name:'Add student'}).click();
      await learnerCard.getByText(name,{exact:true}).waitFor();
    }
    const form=page.locator('article').filter({has:page.getByRole('heading',{name:'Book a lesson',exact:true})});
    async function book(name,start){
      await form.getByLabel('Tutor',{exact:true}).selectOption({label:tutorName+' · English'});
      await form.getByLabel('Student',{exact:true}).selectOption({label:name+' · English'});
      await form.getByLabel('Language',{exact:true}).selectOption('English');
      await form.getByLabel('Start time (UTC)').fill(start);
      await form.getByLabel('Duration',{exact:true}).selectOption('60');
      await form.getByRole('button',{name:'Book lesson',exact:true}).click();
    }
    await book(learnerName,'2032-01-01T10:00');
    await page.getByRole('row').filter({hasText:learnerName}).waitFor();
    await book(otherName,'2032-01-01T10:30');
    await page.getByRole('alert').filter({hasText:/already has a lesson/}).waitFor();
    await book(otherName,'2032-01-01T11:00');
    await page.getByRole('row').filter({hasText:otherName}).waitFor();
    await page.getByRole('link',{name:'Account access'}).click();
    await heading(page,'Account access');
    const card=page.locator('article').filter({has:page.getByRole('heading',{name:'Create student access',exact:true})});
    await card.getByLabel('Profile').selectOption({label:learnerName+' · English'});
    await card.getByLabel('Email').fill(studentEmail);
    await card.getByLabel('Initial password').fill(password);
    await card.getByRole('button',{name:'Create account'}).click();
    await page.getByRole('cell',{name:studentEmail,exact:true}).waitFor();
    await page.getByRole('button',{name:'Sign out'}).click();
    await heading(page,'Sign in to your workspace');
    await signIn(page,studentEmail);
    await heading(page,'My lessons');
    await page.getByRole('row').filter({hasText:tutorName}).waitFor();
    assert.equal(await page.getByRole('row').count(),2);
    assert.equal(await page.getByText(otherName,{exact:true}).count(),0);
    await page.goto(origin+'/accounts');
    await heading(page,'My lessons');
    await page.getByRole('button',{name:'Sign out'}).click();
    await page.goto(origin+'/portal');
    await heading(page,'Sign in to your workspace');
    await context.close();
  } finally { if(browser)await browser.close(); await pool.end(); }
});
