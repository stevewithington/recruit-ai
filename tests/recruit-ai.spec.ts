
import { test, expect } from '@playwright/test';

test.describe('RecruitAI Platform Flow', () => {
  
  test.beforeEach(async ({ page }) => {
    // Mock the Gemini API response
    await page.route('https://generativelanguage.googleapis.com/v1beta/models/**:generateContent*', async route => {
      const json = {
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    step: "FINAL_DECISION",
                    content: "The candidate is a strong fit.",
                    verdict: "PROCEED",
                    candidateInfo: {
                        name: "Jane Doe",
                        email: "jane@example.com",
                        phone: "555-0123"
                    },
                    reasoning: [
                      "Candidate has required 5 years of experience.",
                      "Strong Python skills match the JD."
                    ],
                    questions: [
                      { category: "Validation", text: "Explain your experience with asyncio." },
                      { category: "Behavioral", text: "Tell me about a conflict." }
                    ]
                  })
                }
              ]
            }
          }
        ]
      };
      await route.fulfill({ json });
    });
  });

  test('sign up and profile edit', async ({ page }) => {
    await page.goto('/');
    
    // Switch to Sign Up
    await page.getByText("Don't have an account? Sign Up Free").click();
    await expect(page.getByText("Create your account")).toBeVisible();

    // Fill Sign Up Form
    const uniqueEmail = `user${Date.now()}@example.com`;
    await page.getByTestId('input-name').fill('New User');
    await page.getByTestId('input-company').fill('Tech Corp');
    await page.getByTestId('input-position').fill('Manager');
    await page.getByTestId('input-email').fill(uniqueEmail);
    await page.getByTestId('input-password').fill('securepass');
    await page.getByTestId('input-phone').fill('555-9999');
    
    await page.getByTestId('btn-submit').click();

    // Verify Dashboard Landing
    await expect(page.getByText('Dashboard')).toBeVisible();
    await expect(page.getByText('New User')).toBeVisible(); // Check name in header

    // Go to Profile
    await page.getByTitle('Edit Profile').click();
    await expect(page.getByText('Your Profile')).toBeVisible();
    
    // Verify pre-filled data
    await expect(page.getByTestId('profile-name')).toHaveValue('New User');
    await expect(page.getByTestId('profile-company')).toHaveValue('Tech Corp');

    // Edit Profile
    await page.getByTestId('profile-name').fill('Updated User Name');
    await page.getByTestId('profile-save').click();
    await expect(page.getByText('Profile updated successfully')).toBeVisible();
    
    // Verify Header Update
    await expect(page.getByText('Updated User Name')).toBeVisible();
  });

  test('full user journey: login -> create role -> screen candidate', async ({ page }) => {
    // 1. Landing Page & Login
    await page.goto('/');
    await expect(page.getByText('RecruitAI')).toBeVisible();
    
    await page.getByTestId('login-email').fill('recruiter@example.com');
    await page.getByTestId('login-password').fill('password123');
    await page.getByTestId('login-btn').click();

    // 2. Dashboard
    await expect(page.getByText('Dashboard')).toBeVisible();
    await expect(page.getByTestId('btn-create-role')).toBeVisible();

    // 3. Create New Role
    await page.getByTestId('btn-create-role').click();
    await expect(page.getByText('Step 1: Define the Role')).toBeVisible();

    await page.getByTestId('input-role-title').fill('Senior React Engineer');
    await page.getByTestId('input-jd-text').fill('We need a Senior React Developer with TypeScript experience.');
    await page.getByTestId('select-role-level').selectOption('Senior');
    await page.getByTestId('input-must-haves').fill('React, TypeScript, 5+ years');
    
    // 4. Save & Proceed to Candidate
    await page.getByTestId('btn-next-step1').click();

    // 5. Upload Candidate
    await expect(page.getByText('Screening for: Senior React Engineer')).toBeVisible();
    
    const buffer = Buffer.from('Candidate Resume: Jane Doe. Expert in React and TypeScript.');
    await page.getByTestId('input-candidate-upload').setInputFiles({
      name: 'resume.txt',
      mimeType: 'text/plain',
      buffer
    });

    await page.getByTestId('btn-analyze').click();

    // 6. Result & Persistence
    await expect(page.getByTestId('result-card')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('RECOMMENDED')).toBeVisible();
    await expect(page.getByText('Jane Doe')).toBeVisible();

    // 7. Verify Back to Role Detail
    await page.getByText('Back to Role').click();
    await expect(page.getByText('Candidates (1)')).toBeVisible();
    await expect(page.getByText('Jane Doe')).toBeVisible();
    await expect(page.getByText('Recommended')).toBeVisible();

    // 8. Verify Dashboard Update
    await page.getByText('Back to Dashboard').click();
    await expect(page.getByTestId('role-card-Senior React Engineer')).toBeVisible();
    await expect(page.getByText('1 Candidates')).toBeVisible();
  });

  test('role lifecycle: create -> edit -> delete', async ({ page }) => {
    // Login
    await page.goto('/');
    await page.getByTestId('login-email').fill('admin@example.com');
    await page.getByTestId('login-password').fill('pass');
    await page.getByTestId('login-btn').click();

    // Create Role
    await page.getByTestId('btn-create-role').click();
    await page.getByTestId('input-role-title').fill('Original Title');
    await page.getByTestId('input-jd-text').fill('Original Description');
    await page.getByTestId('input-must-haves').fill('Must have Java');
    await page.getByTestId('btn-next-step1').click();
    
    // Verify Dashboard/Role Detail transition
    // It creates and goes to screening flow first. We navigate back to role detail via breadcrumbs or logic
    // In current flow: Create -> Screening Step (Candidate Upload).
    await expect(page.getByText('Screening for: Original Title')).toBeVisible();
    
    // Go back to dashboard/role list
    await page.getByText('Back to Dashboard').click(); // Header logic or breadcrumb
    await expect(page.getByTestId('role-card-Original Title')).toBeVisible();

    // Click Role to enter Detail
    await page.getByTestId('role-card-Original Title').click();
    await expect(page.getByText('Original Title')).toBeVisible();

    // Edit Role
    await page.getByText('Edit Role').click();
    await expect(page.getByTestId('input-role-title')).toHaveValue('Original Title');
    await page.getByTestId('input-role-title').fill('Updated Title');
    await page.getByTestId('btn-next-step1').click(); // Save Changes

    // Verify Update
    await expect(page.getByText('Updated Title')).toBeVisible();

    // Delete Role
    page.on('dialog', dialog => dialog.accept()); // Handle confirmation alert
    await page.getByText('Delete').click();

    // Verify Dashboard
    await expect(page.getByText('Dashboard')).toBeVisible();
    await expect(page.getByText('Updated Title')).not.toBeVisible();
  });
});
