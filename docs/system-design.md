# CareerForge system design

[Open the interactive system map](careerforge-system.html) in a browser to follow individual requests. Use **Print all flows** to export the overview and five walkthroughs to PDF.

This describes the working tree on December 25, 2026. The API and execution worker share a Node.js process. MongoDB persists the queue. OnlineCompiler runs submitted programs.

## Architecture canvas

![CareerForge architecture](careerforge.svg)

[Full-size SVG](careerforge.svg) ? [Editable Eraser source](careerforge.eraser)

To edit in Eraser, create an Architecture diagram and paste the contents of the source file into its code editor. The SVG uses a fixed layout for documentation. Eraser lays out the editable version automatically.

## What happens after Submit

```mermaid
sequenceDiagram
    participant UI as Editor
    participant API as Express
    participant DB as MongoDB
    participant W as Queue worker
    participant P as OnlineCompiler
    UI->>API: POST code, language and problem ID
    API->>API: Authenticate, validate and prepare test plan
    API->>DB: Store owner-scoped job
    API-->>UI: 202 and execution ID
    par Worker loop
        loop Until completion or stopping verdict
            W->>DB: Claim job and reserve credits
            W->>P: Execute case or compatible batch
            P-->>W: Execution status and output
            W->>W: Map verdict and compare answers
            W->>DB: Update counts and requeue or record result
        end
    and Browser polling
        loop While HTTP 202
            UI->>API: GET /api/code/executions/:id
            API->>DB: Read job belonging to this user
            API-->>UI: Phase and confirmed counts, final result or error
        end
    end
```

| Action | Route under /api | Persistent outcome |
|---|---|---|
| Run a sheet example or custom input | POST /code/sheet-preview | Temporary job |
| Submit a sheet or contest solution | POST /progress/sheet-attempt | SheetAttempt |
| Run a database problem | POST /code/run | Temporary job |
| Submit a database problem | POST /code/submit | Submission, progress on acceptance and eligible daily reward |
| Report a visit | POST /device/audience | Browser record updated by ID |

Private test coverage differs by problem. The UI polls for aggregate counts and receives visible case details in the final response. A worker can process multiple cases between polls. The time a request spends waiting for credits or a worker is separate from program runtime.

## Implementation references

- [Startup and middleware](../server/server.js) and [database connection](../server/config/db.js)
- [Browser session](../client/src/context/AuthContext.jsx) and [Axios polling](../client/src/api/axios.js)
- [Request handling](../server/controllers/codeController.js), [queue](../server/services/execution/queue.js), [judge](../server/services/codeRunnerService.js) and [provider adapter](../server/services/execution/onlineCompiler.js)
- [Sheet cases](../server/services/sheetJudge.js), [database problem driver](../server/services/problemDriver.js) and [daily rewards](../server/services/potd.service.js)
- [Audience tracking](../server/routes/audience.js) and [admin counts](../server/controllers/adminController.js)
- [Problem audit and remaining coverage gaps](../server/audit/judge.md)

The repository contains a Render backend configuration. The deployed frontend host, live service versions, instance count and traffic were not verified.
