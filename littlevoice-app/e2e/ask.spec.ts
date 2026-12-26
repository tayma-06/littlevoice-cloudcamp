import { expect, test, type Page } from '@playwright/test'

async function open(page: Page, lang = 'en') {
  await page.addInitScript((value) => localStorage.setItem('lv-lang', value), lang)
  await page.goto('/#caregiver')
  await page.locator('input[name=pin]').fill('2468')
  await page.locator('input[name=again]').fill('2468')
  await page.locator('.cg-pin .primary').click()
  await page.locator('.cg-nav [data-tab=ask]').click()
}
async function ask(page: Page, question: string) {
  await page.locator('input[name=question]').fill(question)
  await page.keyboard.press('Enter')
  const reply = page.locator('.qa-reply').first()
  await expect(reply.locator('.qa-question')).toHaveText(question)
  return reply
}

test('a caregiver finds answers in the guide and in a document, then removes both', async ({ page }) => {
  await open(page)
  await expect(page.getByRole('heading', { name: 'Ask a question' })).toBeVisible()
  const guide = await ask(page, 'How long does the invitation code last?')
  await expect(guide).toContainText('No answer model is running')
  await expect(guide.locator('details').first()).toHaveAttribute('open', '')
  await expect(guide.locator('details').first()).toContainText('expires in 24 hours')
  const nothing = await ask(page, 'Who won the cricket match yesterday?')
  await expect(nothing.getByRole('heading', { name: 'No answer found' })).toBeVisible()
  await expect(nothing.locator('details')).toHaveCount(0)

  // Adding documents needs its own permission.
  await expect(page.locator('.qa-add')).toHaveCount(0)
  await page.getByRole('button', { name: 'Settings' }).click()
  await page.locator('input[name=assistant]').check()
  await page.getByRole('button', { name: 'Save permissions' }).click()
  await expect(page.getByText('Permissions saved.')).toBeVisible()
  await page.locator('.cg-nav [data-tab=ask]').click()
  await page.getByText('Add a document').click()
  await page.locator('input[type=file]').setInputFiles({
    name: 'Clinic letter.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('Bring the green folder to the clinic. রুমির চশমা সঙ্গে আনবেন।', 'utf8'),
  })
  await expect(page.locator('input[name=title]')).toHaveValue('Clinic letter')
  await page.getByRole('button', { name: 'Add document' }).click()
  await expect(page.getByText('Document added.')).toBeVisible()
  const document = await ask(page, 'Which folder goes to the clinic?')
  await expect(document.locator('details').first()).toContainText('Bring the green folder')
  await expect(document.locator('details').first()).toContainText('Your document')

  await page.getByRole('button', { name: 'Delete Clinic letter' }).click()
  await page.getByRole('button', { name: 'Confirm · Delete document' }).click()
  await expect(page.getByText('Document deleted.')).toBeVisible()
  // Earlier answers may quote the document, so they go too.
  await expect(page.locator('.qa-reply')).toHaveCount(0)
  await expect((await ask(page, 'Which folder goes to the clinic?')).getByText('green folder')).toHaveCount(0)
})

test('Bangla questions get Bangla passages on a phone, and a PDF is refused with advice', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 780 })
  await open(page, 'bn')
  const reply = await ask(page, 'আমন্ত্রণের কোড কতক্ষণ চলে?')
  await expect(reply.locator('details').first()).toContainText('২৪ ঘণ্টা পরে বাতিল হয়')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.locator('.cg-nav [data-tab=profile]').click()
  await page.locator('input[name=assistant]').check()
  await page.getByRole('button', { name: 'অনুমতি সংরক্ষণ করুন' }).click()
  await expect(page.getByText('অনুমতি সংরক্ষিত হয়েছে।')).toBeVisible()
  await page.locator('.cg-nav [data-tab=ask]').click()
  await page.locator('.qa-add summary').click()
  await page.locator('input[type=file]').setInputFiles({
    name: 'report.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from([37, 80, 68, 70, 0, 255]),
  })
  await expect(page.getByRole('alert')).toContainText('পিডিএফ')
  await expect(page.locator('textarea[name=text]')).toHaveValue('')
})

test('a written answer links every sentence to its source', async ({ page }) => {
  // The test server has no model, so this reply is made up to check how an answer is shown.
  await page.route('**/api/ask/question', (route) =>
    route.fulfill({
      json: {
        language: 'en',
        status: 'answered',
        answer: [
          { text: 'The code expires in 24 hours.', sources: [1] },
          { text: '<b>It works once.</b>', sources: [2] },
        ],
        sources: [
          { kind: 'guide', title: 'Inviting a therapist', text: 'It expires in 24 hours.' },
          { kind: 'record', title: 'Note', text: 'First line.\nIt works once.' },
        ],
        search: 'meaning',
        model: { name: 'example:4b', local: true },
        reason: null,
      },
    }),
  )
  await open(page)
  const reply = await ask(page, 'How long does the code last?')
  await expect(reply).toContainText('Written by example:4b on this computer · Searched by meaning and words')
  // Model text is always plain text.
  await expect(reply.locator('.qa-answer')).toContainText('<b>It works once.</b>')
  await expect(reply.locator('details[open]')).toHaveCount(0)
  await reply.getByRole('button', { name: 'Show source 2' }).click()
  await expect(reply.locator('details[open]')).toHaveCount(1)
  await expect(reply.locator('details[open]')).toContainText('It works once.')
  await expect(reply.locator('summary').nth(1)).toBeFocused()
})
