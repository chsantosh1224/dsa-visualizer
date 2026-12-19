import { expect, test } from '@playwright/test'

test('open Two Pointers from Home and step through it', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: /Two Pointers/ }).click()
  await expect(page).toHaveURL(/\/pattern\/two-pointers$/)

  const note = page.getByTestId('note')
  const first = await note.textContent()
  const next = page.getByRole('button', { name: /Next/ })
  for (let i = 0; i < 3; i++) await next.click()

  await expect(page.getByText('step 4 /')).toBeVisible()
  await expect(note).not.toHaveText(first ?? '')
})
