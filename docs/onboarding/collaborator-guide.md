# Getting set up on the Aldar Robotics web app

**The site:** https://roboticdeploymentsataldar.netlify.app (fleet map, Market Pulse and Market Scout)
**The code:** GitHub repository `jeremyshorter32-max/Robotics-App`

You make changes by asking Claude Code in plain English. Claude edits the code, tests it and sends it to GitHub. Jeremy reviews it, and Netlify publishes the site automatically once a change reaches the `main` branch.

---

## Before you start

- **A GitHub account,** with Jeremy's invite accepted. Look for the email from GitHub, or open https://github.com/notifications and click **Accept invitation**.
- **A paid Claude plan** (Pro, Max, Team or Enterprise), so you can use Claude Code on the web.

## Step 1: Connect GitHub to Claude

1. Go to **https://claude.ai/connect-github** while signed in to your Claude account.
2. Sign in to GitHub if asked, and approve the Claude GitHub App.
3. When asked which repositories to allow, make sure **Robotics-App** is included.

If Robotics-App doesn't show up later:
- Check that you've accepted the GitHub invite.
- Then ask Jeremy to confirm that the Claude GitHub App on his account has access to Robotics-App.

## Step 2: Set up a cloud environment

The environment controls what Claude's sandbox can reach on the internet.

1. Go to **https://claude.ai/code**.
2. Open the **cloud environment menu** in the top bar, then create a new environment (or **Edit** an existing one).
3. Fill it in as follows:
   - **Name:** `robotics-app`
   - **Network access:** **Limited**, with **Allow package managers** ticked
   - **Allowed domains:** add these two, so Claude can check the live site and test Market Scout's news search:
     - `roboticdeploymentsataldar.netlify.app`
     - `news.google.com`
   - **Environment variables:** none
   - **Setup script:** none. The site is plain HTML and JavaScript, and the browser Claude uses for testing is already installed.
4. Save it.

If Claude later says a website was blocked, add that domain under **Allowed domains** the same way.

## Step 3: Start your first session

1. In **https://claude.ai/code**, start a new session.
2. Select the repository **jeremyshorter32-max/Robotics-App**.
3. Select the environment **robotics-app**.

## Step 4: Make a test change

Paste this prompt into the session, replacing **YOUR NAME**:

```
Hi Claude. I'm YOUR NAME, joining the Aldar Robotics web app as a collaborator.
Before anything else, read README.md so you understand how the site is built.

House rules for this project:
- Never push to main and never merge. Work on a new branch and open a pull
  request for Jeremy to review. Netlify publishes main automatically.
- Test every visible change in a browser at desktop and phone sizes before
  pushing, and tell me the result.
- Keep data changes to the data files (data/fleet-data.js,
  data/construction-data.js, intel/scout/providers.json) and explain each one.
- If main has moved on since you started, bring in the latest main before you
  push.

First task, a test change only:
1. Create a branch called test/YOUR-NAME-first-change.
2. Add a short file docs/team/YOUR-NAME.md with my name, today's date and the
   line "Test change: confirming my Claude Code and GitHub access works."
3. Commit it, push the branch, and open a pull request to main titled
   "Test: YOUR NAME onboarding". Don't merge it.
4. Give me the pull request link, and confirm that nothing on the live site
   changed.
```

**What a good result looks like:**
- Claude reports a **pull request link**. Open it to check you can see it on GitHub.
- The live site is unchanged.
- Send Jeremy the link. He'll merge or close it, which confirms the whole path works.

## Day-to-day after that

- **Ask in plain English.** For example: *"Add a new planned deployment: 3 Pudu CC1 Pro at Yas Mall, owner …"* or *"Change the Analog trial at Noya to Live."*
- **Each piece of work ends as a pull request.** Claude creates the branch, tests and pushes, and Jeremy reviews and publishes. Nothing reaches the live site without his approval.
- **Changes collide sometimes.** Others, including the weekly Market Pulse bot, also change the project. If Claude says `main` has moved on, let it bring in the latest changes before pushing.
- **Attach materials to your message.** Spreadsheets, PDFs, photos and videos can go straight into the chat, and Claude will work from them.

## If something goes wrong

| Problem | Fix |
|---|---|
| Robotics-App isn't in the repository list | Accept the GitHub invite, then reconnect at https://claude.ai/connect-github. If it still doesn't show, ask Jeremy to check the Claude GitHub App's access on his account |
| Claude can't push ("permission denied") | The invite isn't accepted yet, or you were given Read rather than Write access. Ask Jeremy |
| Claude says a website was blocked | Add that domain under **Allowed domains** in the robotics-app environment (Step 2), then ask Claude to try again |
| Claude says the session has no repository | Start a new session with Robotics-App selected. Repositories are chosen when a session starts |
| Anything else | Ask Claude to explain the problem in plain English, then send that to Jeremy |
