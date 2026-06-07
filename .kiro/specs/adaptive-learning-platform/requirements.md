# Requirements Document

## Introduction

ContextCraft is a full-stack AI-powered adaptive learning platform. Users upload documents (PDF, text, URL) and the system builds personalized learning paths using Socratic questioning powered by an LLM. The AI detects knowledge gaps by analyzing user responses and adapts question difficulty using Bloom's Taxonomy levels. The platform features a knowledge graph visualization, session history, gamification, and shareable learning reports.

## Glossary

- **Platform**: The ContextCraft adaptive learning system comprising the frontend application, backend API, and AI layer
- **Document_Processor**: The subsystem responsible for ingesting, chunking, and embedding uploaded documents
- **Questioning_Engine**: The AI subsystem that generates Socratic questions adapted to the user's knowledge level using Bloom's Taxonomy
- **Knowledge_Model**: A per-user data structure mapping concepts to mastery scores (0–100) stored in PostgreSQL
- **Knowledge_Graph**: A graph structure representing relationships between concepts, stored as an adjacency list in PostgreSQL
- **Session**: A bounded interaction where the user answers a sequence of adaptive questions on a topic
- **Mastery_Score**: A numeric value from 0 to 100 representing a user's proficiency with a specific concept
- **Bloom_Level**: One of the six Bloom's Taxonomy cognitive levels: Remember, Understand, Apply, Analyze, Evaluate, Create
- **Chunk**: A segment of a document produced by the Document_Processor for embedding and retrieval
- **Embedding**: A vector representation of a Chunk stored in the vector database for similarity search
- **Learning_Path**: An ordered sequence of concepts and activities generated to address identified knowledge gaps
- **RAG_Pipeline**: The Retrieval-Augmented Generation pipeline that retrieves relevant Chunks to provide context for question generation
- **Streak**: A consecutive-day engagement metric tracked for gamification purposes
- **Report_Generator**: The subsystem that produces shareable summaries of a user's learning progress

## Requirements

### Requirement 1: Document Upload and Processing

**User Story:** As a learner, I want to upload documents in multiple formats, so that the platform can build a knowledge base from my study materials.

#### Acceptance Criteria

1. WHEN a user uploads a PDF file, THE Document_Processor SHALL extract text content and split it into Chunks with a configurable size between 256 and 4096 characters (default 1024) and a configurable overlap between 0 and 50% of chunk size (default 20%)
2. WHEN a user uploads a plain text file, THE Document_Processor SHALL split the text into Chunks with a configurable size between 256 and 4096 characters (default 1024) and a configurable overlap between 0 and 50% of chunk size (default 20%)
3. WHEN a user provides a URL, THE Document_Processor SHALL fetch the page content within 30 seconds, extract readable text, and split it into Chunks with a configurable size between 256 and 4096 characters (default 1024) and a configurable overlap between 0 and 50% of chunk size (default 20%)
4. WHEN Chunks are created, THE Document_Processor SHALL generate Embeddings for each Chunk and store them in the vector database
5. WHEN Chunks are created, THE Document_Processor SHALL extract concept entities and add them as nodes to the user's Knowledge_Graph
6. IF a document upload fails due to an unsupported format, THEN THE Platform SHALL return an error message specifying the supported formats (PDF, text, URL)
7. IF a document exceeds 50 MB, THEN THE Platform SHALL return an error message specifying the 50 MB size limit
8. WHEN document processing completes, THE Platform SHALL display an in-app notification indicating the document name and that it is ready for study
9. IF a URL fetch fails due to timeout, unreachable host, or non-200 response, THEN THE Platform SHALL return an error message indicating the fetch failure reason and the provided URL
10. IF text extraction from a document produces no readable content (0 characters after whitespace trimming), THEN THE Platform SHALL return an error message indicating that no extractable text was found in the uploaded document

### Requirement 2: Adaptive Socratic Questioning

**User Story:** As a learner, I want to be asked questions that adapt to my current understanding, so that I can learn efficiently through guided discovery.

#### Acceptance Criteria

1. WHEN a user starts a Session on a topic, THE Questioning_Engine SHALL retrieve relevant Chunks via the RAG_Pipeline and generate an initial question at the user's current Bloom_Level for that concept within 5 seconds of session initiation
2. WHEN a user submits a response, THE Questioning_Engine SHALL evaluate the response by classifying it into one of four categories: incorrect, shallow (addresses the question but lacks reasoning or evidence), adequate (correct with supporting reasoning), or mastery (correct with reasoning that demonstrates ability to extend or apply the concept)
3. WHEN a user receives 3 consecutive "adequate" or "mastery" evaluations at the current Bloom_Level within the same concept, THE Questioning_Engine SHALL escalate to the next Bloom_Level for subsequent questions on that concept, up to a maximum of the Create level
4. WHEN a user's response is evaluated as "incorrect" or "shallow", THE Questioning_Engine SHALL generate a follow-up question at the same or one lower Bloom_Level (minimum: Remember) that targets the specific misunderstanding or gap identified in the evaluation
5. WHILE a Session is active, THE Questioning_Engine SHALL stream AI responses to the frontend via WebSocket connection
6. WHEN a user's response is evaluated as "incorrect" for a concept, THE Questioning_Engine SHALL record the gap in the user's Knowledge_Model and decrease the Mastery_Score for the affected concept by a defined decrement
7. THE Questioning_Engine SHALL generate responses exclusively as questions or prompts that guide the learner toward discovering the answer, without stating the correct answer directly
8. IF the WebSocket connection drops during a Session, THEN THE Platform SHALL preserve the Session state for at least 10 minutes and allow the user to resume from the last question upon reconnection
9. IF a user reaches the Create Bloom_Level and receives 3 consecutive "adequate" or "mastery" evaluations, THEN THE Questioning_Engine SHALL mark the concept as mastered in the user's Knowledge_Model and notify the user of concept completion

### Requirement 3: User Knowledge Model Management

**User Story:** As a learner, I want the system to track my understanding of each concept, so that questions and learning paths are personalized to my needs.

#### Acceptance Criteria

1. WHEN a user first answers a question about a concept that has no existing Knowledge_Model entry, THE Platform SHALL create a Knowledge_Model entry for that concept with an initial Mastery_Score of 0 before applying the score adjustment for that answer
2. WHEN a user correctly answers a question about a concept, THE Platform SHALL increase the Mastery_Score for that concept by an increment equal to the Bloom_Level of the question multiplied by a configurable base increment (default: 5 points), where Bloom_Level is an integer from 1 (Remember) to 6 (Create)
3. WHEN a user incorrectly answers a question about a concept, THE Platform SHALL decrease the Mastery_Score for that concept by a decrement equal to the Bloom_Level of the question multiplied by a configurable base decrement (default: 2 points), where Bloom_Level is an integer from 1 (Remember) to 6 (Create)
4. IF a score adjustment would result in a Mastery_Score below 0 or above 100, THEN THE Platform SHALL clamp the Mastery_Score to 0 or 100 respectively
5. WHEN a Mastery_Score is updated, THE Platform SHALL record a timestamped history entry containing the user identifier, concept identifier, previous score, new score, question identifier, and timestamp accurate to the second
6. THE Platform SHALL associate each concept node in the Knowledge_Graph with its corresponding Mastery_Score from the Knowledge_Model

### Requirement 4: Knowledge Graph Visualization

**User Story:** As a learner, I want to see a visual map of concepts and their relationships, so that I can understand how topics connect and where my gaps are.

#### Acceptance Criteria

1. WHEN a user navigates to the knowledge graph view, THE Platform SHALL render an interactive graph visualization using D3.js showing concept nodes and relationship edges within 3 seconds for graphs of up to 200 nodes
2. THE Platform SHALL color-code each concept node based on its Mastery_Score using a continuous gradient where scores 0–39 map to warm tones, 40–69 map to neutral tones, and 70–100 map to cool tones
3. WHEN a user clicks a concept node, THE Platform SHALL display the concept details including current Mastery_Score, Bloom_Level reached, and a list of directly related concepts with their relationship labels
4. WHEN a user hovers over a concept node, THE Platform SHALL visually distinguish the hovered node's directly connected concepts and their relationship edges by increasing their opacity to full while reducing unconnected elements to at most 30% opacity
5. WHEN a user interacts with the graph, THE Platform SHALL support zoom between 25% and 400% of default scale, pan in all directions, and drag to reposition individual nodes
6. WHILE the graph contains more than 50 nodes, THE Platform SHALL apply clustering to group related concepts by their parent topic, displaying each cluster as a single expandable node labeled with the topic name and child count
7. IF the knowledge graph contains zero concept nodes, THEN THE Platform SHALL display an empty-state message indicating that no concepts have been started yet and suggesting a starting action

### Requirement 5: Session History and Mastery Dashboard

**User Story:** As a learner, I want to review my past sessions and overall progress, so that I can track my learning over time.

#### Acceptance Criteria

1. THE Platform SHALL display a dashboard showing the user's overall mastery statistics including total number of concepts with a Mastery_Score of 80 or above, average Mastery_Score across all concepts, and the current streak count defined as consecutive calendar days with at least one completed Session
2. WHEN a user navigates to session history, THE Platform SHALL display a paginated chronological list of past Sessions, showing a maximum of 20 Sessions per page, with each entry displaying the date, topic, duration in minutes, and number of concepts covered
3. WHEN a user selects a past Session, THE Platform SHALL display the full question-and-answer transcript for that Session in the order the questions were presented
4. THE Platform SHALL display a mastery progress chart showing Mastery_Score changes over the most recent 90 days for each concept, displaying a maximum of 20 concepts at a time
5. WHEN new Session data is available, THE Platform SHALL update the dashboard statistics within 5 seconds of Session completion
6. IF a user has no completed Sessions, THEN THE Platform SHALL display the dashboard with all statistics showing zero values and the session history displaying an empty-state message indicating no sessions have been completed
7. WHEN a user navigates to session history containing more than 20 Sessions, THE Platform SHALL provide pagination controls allowing navigation between pages of results

### Requirement 6: Learning Path Generation

**User Story:** As a learner, I want the system to recommend a sequence of topics to study, so that I can efficiently fill my knowledge gaps.

#### Acceptance Criteria

1. WHEN a user requests a Learning_Path, THE Platform SHALL analyze the Knowledge_Model to identify concepts with Mastery_Scores below 60 and return the resulting path containing no more than 50 concepts
2. WHEN generating a Learning_Path, THE Platform SHALL order concepts by prerequisite dependencies from the Knowledge_Graph, placing foundational concepts before advanced ones; IF a cycle exists among prerequisites, THEN THE Platform SHALL group the mutually dependent concepts at the same position in the path
3. WHEN a Learning_Path is generated, THE Platform SHALL estimate the time required for each concept in minutes, calculated proportionally to the gap between current and target Mastery_Score, with each concept displaying an estimate between 5 and 120 minutes
4. WHEN a user achieves a Mastery_Score of 60 or above for a concept in the Learning_Path, THE Platform SHALL mark it as complete and recalculate the remaining path within 5 seconds
5. IF no knowledge gaps exist (all Mastery_Scores are 60 or above), THEN THE Platform SHALL suggest between 1 and 10 advanced topics at higher Bloom_Levels for further study
6. IF the Knowledge_Graph contains no prerequisite dependencies for the identified gap concepts, THEN THE Platform SHALL order those concepts by ascending Mastery_Score

### Requirement 7: Streak and Gamification System

**User Story:** As a learner, I want to be motivated through streaks and achievements, so that I maintain consistent study habits.

#### Acceptance Criteria

1. WHEN a user completes at least one Session in a calendar day (defined by the user's local timezone), THE Platform SHALL increment the user's Streak count by one, starting from zero for a new user's first qualifying day
2. WHEN the start of a new calendar day (user's local timezone) is reached and the user did not complete any Session during the previous calendar day, THE Platform SHALL reset the user's Streak count to zero
3. WHEN a user reaches a milestone (first session completed, 7-day streak, 30-day streak, first concept mastered at a score of 80 out of 100, or 10 concepts mastered), THE Platform SHALL award the corresponding achievement badge exactly once per milestone
4. WHEN a user earns a new achievement, THE Platform SHALL display a notification showing the achievement name, description, and an animation, and the notification SHALL remain visible for at least 5 seconds or until the user dismisses it
5. THE Platform SHALL display the current Streak count and all earned achievements on the user dashboard
6. IF the Platform is unable to retrieve streak or achievement data, THEN THE Platform SHALL display the dashboard with a message indicating that gamification data is temporarily unavailable and SHALL retry retrieval within 10 seconds

### Requirement 8: Shareable Learning Reports

**User Story:** As a learner, I want to generate and share a summary of my learning progress, so that I can demonstrate my knowledge to others.

#### Acceptance Criteria

1. WHEN a user requests a learning report, THE Report_Generator SHALL produce a summary containing: concepts where the user has achieved a Bloom_Level of 4 or higher listed as mastered, total accumulated study time in hours and minutes, the highest Bloom_Level achieved per concept, and a static image representation of the user's knowledge graph at the time of generation
2. WHEN a user generates a report, THE Report_Generator SHALL generate a unique shareable URL of no more than 128 characters for that report, accessible without authentication
3. WHEN a report URL is accessed, THE Platform SHALL render a read-only view of the learning report displaying the user's display name as captured at report generation time and the report generation date
4. WHEN a user generates a report, THE Report_Generator SHALL produce the report within 10 seconds
5. IF a shareable report URL is accessed after 90 days from the report generation date, THEN THE Platform SHALL display a message indicating the report has expired and no report content shall be shown
6. IF a user requests a learning report and has no recorded study activity, THEN THE Report_Generator SHALL display a message indicating that insufficient data is available to generate a report

### Requirement 9: Authentication and Authorization

**User Story:** As a user, I want to securely access my account and data, so that my learning progress is private and persistent.

#### Acceptance Criteria

1. THE Platform SHALL authenticate users via Clerk using JWT-based tokens
2. WHEN an unauthenticated user attempts to access a protected resource, THE Platform SHALL redirect the user to the sign-in page within 2 seconds
3. IF a user attempts to access a Knowledge_Model, Session, or document belonging to another user, THEN THE Platform SHALL deny the request and display an error message indicating access is not permitted, without revealing the existence or content of the other user's resource
4. WHEN a user's JWT token expires, THE Platform SHALL attempt a silent token refresh within 5 seconds before requiring re-authentication
5. IF a token refresh fails, THEN THE Platform SHALL redirect the user to the sign-in page and preserve the intended destination URL for post-login redirect
6. THE Platform SHALL treat all routes requiring user-specific data (Knowledge_Model, Sessions, documents, and user profile) as protected resources, and SHALL allow unauthenticated access only to the sign-in page, sign-up page, and public marketing pages

### Requirement 10: Real-Time Streaming and Communication

**User Story:** As a learner, I want to see AI responses appear in real time, so that the interaction feels natural and responsive.

#### Acceptance Criteria

1. WHEN the Questioning_Engine generates a response, THE Platform SHALL stream token batches of up to 10 tokens to the frontend via a WebSocket connection with a maximum latency of 200ms per token batch
2. WHILE a streaming response is in progress, THE Platform SHALL display a typing indicator to the user
3. WHEN a streaming response completes, THE Platform SHALL signal end-of-stream to the frontend so it can finalize the message display
4. THE Platform SHALL maintain a heartbeat on active WebSocket connections every 30 seconds to detect disconnections
5. IF a WebSocket connection cannot be established, THEN THE Platform SHALL fall back to HTTP polling with a 2-second interval for a maximum of 30 seconds before displaying a connection failure message to the user
6. IF the WebSocket connection drops while a streaming response is in progress, THEN THE Platform SHALL attempt to reconnect within 5 seconds, resume delivery from the last acknowledged token batch, and display a reconnection status indicator to the user
7. IF reconnection fails after 3 attempts, THEN THE Platform SHALL display an error message indicating the connection was lost and preserve any partial response already rendered so the user does not lose visible content

### Requirement 11: Document Parser and Serializer

**User Story:** As a developer, I want robust parsing of uploaded documents into structured chunks, so that the system reliably processes diverse input formats.

#### Acceptance Criteria

1. WHEN a valid PDF file of up to 50 MB and up to 500 pages is provided, THE Document_Processor SHALL parse the PDF into a structured Document object containing pages, text content, and metadata within 30 seconds
2. WHEN a Document object is serialized, THE Document_Processor SHALL produce a valid JSON representation that preserves all content and metadata
3. THE Document_Processor SHALL ensure that for all valid Document objects, parsing a serialized JSON representation and re-serializing produces byte-equivalent JSON output when keys are sorted deterministically (round-trip property)
4. IF a PDF contains images without OCR text, THEN THE Document_Processor SHALL flag those pages as containing unprocessable content in the Document object and continue processing remaining pages
5. WHEN a URL is fetched, THE Document_Processor SHALL parse the HTML into a structured Document object preserving heading hierarchy and paragraph structure, completing the fetch within 10 seconds
6. IF the provided PDF is corrupt or unreadable, THEN THE Document_Processor SHALL reject the input and return an error response indicating the file could not be parsed, without partially created Document objects
7. IF a URL fetch fails due to timeout, connection error, or non-success HTTP status, THEN THE Document_Processor SHALL return an error response indicating the fetch failure reason and the target URL
