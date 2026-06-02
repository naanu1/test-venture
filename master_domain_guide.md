# The Master Guide to Venture School

I am going to explain this to you from the absolute ground up. We will not talk about code. We will talk about **how this business works in the real world**, and how the software maps to that real-world business.

---

## 1. The Core Domain: What is an "Accelerator Program"?

In the real world, starting a company is hard. If you have an idea, you usually don't know what to do first. 

An **Accelerator Program** (like Y Combinator or Techstars) is a real-world boot camp for startup founders. It usually lasts 10 to 12 weeks. 
*   **The Goal:** Take a person with just a vague idea, and over 10 weeks, force them to build a prototype, talk to customers, and finally, pitch to rich investors for funding.
*   **The Problem:** Running physical accelerators is expensive and requires humans to coach the founders.
*   **The Venture School Solution:** This codebase is a *digital, AI-powered accelerator*. It replaces human coaches with AI to guide founders through the process.

---

## 2. Why Are There Two Different Flows? (The Business Model)

You asked why there are two flows and how they are activated. It is because Venture School operates two different business models: **B2C** (Direct to Consumer) and **B2B** (Business to Business).

### Flow 1: The B2C Flow (Interactive AI Onboarding)
*   **Who is this for?** Anyone on the internet. A random person who wants to try building a startup for free.
*   **How is it activated?** The user clicks "Register as Founder".
*   **What happens?** Because there are no humans to manage thousands of random internet users, the platform relies 100% on the AI. The user chats with the AI (Step 1 to 5), the AI gives them an idea, and throws them immediately into a short, 5-day "Sprint" to test it out.

### Flow 2: The B2B Flow (Formal Application)
*   **Who is this for?** Paying clients. For example, Middlesex University (GTS) pays Venture School to host a private 10-week Accelerator exclusively for their university students. 
*   **How is it activated?** The student clicks "New Application" on the Welcome screen.
*   **What happens?** Because this is a prestigious, paid 10-week program, they cannot just click a button and enter. They must fill out a long, formal application (Section A, B, C) proving they are worthy. 

---

## 3. The Admin Panel: Who Approves Flow 2?

For Flow 2 (the formal application), the student is blocked from entering the platform until a human approves them. 

*   **Where is the Admin Page?** It is located at a hidden URL on the website (e.g., `/admin`). 
*   **How do they access it?** In the database, every user has a `role`. Normal users have `role: 'user'`. Staff members have `role: 'admin'`. Only people with the admin role can see the Admin Dashboard.
*   **The Workflow:** The Admin logs in, clicks the "Applicants" tab, reads the student's application, and clicks **"Accept"**. This triggers an email to the student, unlocking their dashboard.

---

## 4. Workbooks (Not Webhooks): The Engine of the Platform

You asked what "Workbooks" are and when they are asked. 
*(Note: Webhooks are a technical programming term. The platform uses **Workbooks**, which means "Homework").*

Once a user is inside the platform (no matter if they came from Flow 1 or Flow 2), they must follow the **Syllabus**. 

*   **When are Workbooks asked?** **Daily.** 
*   If you are in the 10-week accelerator, Week 1 might be "Understanding your customer." 
*   You click on the syllabus for Week 1, Day 1. The platform gives you a short lesson to read. At the bottom of the lesson is a **Workbook**.
*   **What is it?** It is literally just text boxes asking you questions. E.g., *"Who did you interview today?"*, *"What problem did they complain about?"*
*   **Why is this required?** Because the platform is tracking your progress. If you just read the lessons and do no work, your startup will fail. You must type your answers into the daily Workbooks and click **Save**.

---

## 5. Connecting Everything Together: The Grand Finale

Here is how every single feature links together in one continuous, unstoppable flow:

1.  **The Entry:** You apply for the 10-Week Accelerator (Flow 2).
2.  **The Gatekeeper:** An Admin reads your application on the Admin Panel and Accepts you.
3.  **The Grind:** You log into your Dashboard. Over the next 10 weeks, you log in every single day. You read the Syllabus. You fill out your daily **Workbooks**. 
4.  **The Scoring:** Your Dashboard has a **Readiness Score**. Every time you complete a daily workbook, the platform increases your score. It proves you are doing the hard work.
5.  **The Support System:** 
    *   If you get stuck on a workbook, you go to the **Community** tab and post a question to the other students in your cohort. 
    *   If you need professional help, you go to the **Mentors** tab and book a video call with a human expert.
    *   If it's 3 AM, you open the **AI Co-Founder** tab and ask the AI for advice.
6.  **The Structure:** As you learn, you go to the **Venture Builder** page. You use the AI to convert your messy daily workbook notes into a clean, professional **Lean Canvas** (a 1-page business plan) and **Customer Personas**.
7.  **The Final Pitch (The Climax):** It is Week 10. The accelerator is over. You must pitch to real investors for money. 
    *   You go to the **Pitch Module**. 
    *   The platform checks your Readiness Score. Did you do 10 weeks of workbooks? Yes.
    *   The AI takes *every single word* you typed into those daily workbooks over the last 10 weeks, and instantly generates a beautiful 10-slide **Pitch Deck** and a 3-year **Financial Excel Sheet**. 
    *   Because the AI used your real workbook answers, the pitch deck is incredibly accurate and personalized to you.

**This is the complete domain knowledge.** The platform exists to force people to do the hard, daily work of building a company (Workbooks), and then uses AI to reward them by automatically generating the complex business documents (Pitch Decks, Financials) they need to get funding.
