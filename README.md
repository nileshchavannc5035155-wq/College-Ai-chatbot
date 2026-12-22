# CollegeMate - Vidyalankar Institute of Technology Edition

CollegeMate is a local, rule-based college information chatbot for Vidyalankar Institute of Technology (VIT), Mumbai.

It uses HTML, CSS, JavaScript and JSON. It does not use an AI API, API key or backend server.

## Features

- VIT-specific college and course information
- 2026-27 admission information and official source links
- Cutoff, fee and placement fallback handling
- Greetings and normal conversation
- Keyword and synonym matching
- Course and follow-up context memory
- Suggested questions
- Quick category buttons
- Typing indicator
- User and chatbot avatars
- Clear chat
- Responsive design

## Official JSON Files

- `college_info.json`
- `courses.json`
- `admissions.json`
- `cutoffs.json`
- `fees.json`
- `scholarships.json`
- `placements.json`
- `facilities.json`
- `hostel_transport.json`
- `examinations.json`
- `contacts.json`
- `faqs.json`
- `sources.json`
- `faq.json` - retained for backward-compatible original FAQs

## Data Verification

Every important record includes:

- `id`
- `category`
- `questionKeywords`
- `answer`
- `sourceUrl`
- `sourceName`
- `academicYear`
- `lastVerified`
- `verificationStatus`

Verification statuses are:

- `verified`
- `needs_review`
- `unavailable`
- `outdated`

The project does not invent cutoff marks, fee amounts, scholarship eligibility or placement guarantees. When official values were not found or could not be summarized safely, they are marked unavailable or need review.

## Run with VS Code Live Server

1. Open VS Code.
2. Open the `FAQ_Chatbot` folder.
3. Install **Live Server** by Ritwick Dey.
4. Open `index.html`.
5. Right-click and choose **Open with Live Server**.
6. Use the browser address shown by Live Server.

GitHub Pages or a local HTTP server is required because `fetch()` loads local JSON files.

GitHub Pages compatibility:

1. Ensure `index.html` is in the repository root.
2. Commit and push `index.html`, `style.css`, `script.js` and every JSON file.
3. Open repository Settings.
4. Open Pages.
5. Choose the `main` branch and `/ (root)`.
6. Save and wait for GitHub to publish the site.
7. Open `https://nileshchavannc5035155-wq.github.io/College-Ai-chatbot/`.

## Run with Docker

Docker packages the existing HTML, CSS, JavaScript and JSON files using the
`nginx:alpine` web server. No API key or paid service is required.

### Requirements

- Docker Desktop or Docker Engine
- Docker Compose

### Build and run

From the project directory (`FAQ_Chatbot`), run:

```bash
docker compose up --build
```

Open **http://localhost:8080** in a browser. Docker Compose maps host port
8080 to nginx port 80.

To build and start the application in the background:

```bash
docker compose up --build -d
```

### Stop

Stop the running containers while keeping the Docker setup:

```bash
docker compose stop
```

Stop and remove the containers and Compose network:

```bash
docker compose down
```

Restart the stopped service with:

```bash
docker compose start
```

### Build only

To build the Docker image without starting it:

```bash
docker build -t collegemate .
```

The Compose service is named `collegemate`. If Docker Desktop is running, you
can also start or stop it from the Containers view.

### Share the application

The application can be shared locally with anyone who can reach your computer
by opening `http://<your-computer-IP>:8080`, with your firewall allowing port
8080.

To share a Docker image with someone, export it to a portable archive:

```bash
docker save -o collegemate.tar collegemate
```

The recipient can load it with:

```bash
docker load -i collegemate.tar
docker run --name collegemate -p 8080:80 collegemate
```

Do not push this image to Docker Hub unless you explicitly confirm it. Docker
Hub publishing requires a Docker Hub account and is a separate, optional step.

## Updating Information

Edit the relevant JSON file. Never change JavaScript merely to update a college answer.

Before changing a value:

1. Find the official VIT source.
2. Record the source URL.
3. Record the academic year.
4. Record `2026-12-22` or the real verification date.
5. Use `verified` only for confirmed information.

## Testing

Test:

1. Hi
2. Tell me about VIT
3. Which courses are available?
4. Is Computer Engineering available?
5. What is the IT intake?
6. Tell me about Biomedical Engineering
7. How can I get admission?
8. What documents are required?
9. What is the B.Tech fee?
10. What is the IT cutoff?
11. What is the highest package?
12. Does VIT provide internships?
13. Does VIT have a library?
14. Is hostel information available?
15. How can I contact VIT?
16. What is the academic calendar?
17. An unrelated question

Also test capitalization, extra spaces, Enter, Send, suggestions, all category buttons and Clear chat.

## Official Main Sources

- VIT: https://vit.edu.in/
- About VIT: https://vit.edu.in/about-us/
- Academics: https://vit.edu.in/academic/
- Admissions: https://vit.edu.in/admissions/
- UG admissions: https://vit.edu.in/admission-engineering-ug/
- Direct second-year admissions: https://vit.edu.in/admission-engineering-lateral-entry/
- M.Tech admissions: https://vit.edu.in/admission-engineering-pg/
- MMS admissions: https://vit.edu.in/admission-mms/
- Placements: https://vit.edu.in/placement/
- Student life: https://vit.edu.in/student-life/
- Examinations: https://vit.edu.in/examinations/

## Limitations

- This is keyword matching, not generative AI.
- It cannot verify real-time VIT information.
- It cannot understand every spelling mistake or complex sentence.
- Missing or changing college information is not guessed.
