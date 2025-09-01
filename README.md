### Setup

To run the server:

```bash
git clone https://github.com/maciejszaman/cleeng.git
npm install
npm start
```

To run the tests written in `/src/tests/dnd.test.ts`:

```bash
npm test
```

### Requests

To check user's preferences:

**GET** `localhost:3000/preferences/123`

Output:

```json
{
  "dnd": {
    "start": "22:00",
    "end": "07:00"
  },
  "eventSettings": {
    "item_shipped": {
      "enabled": true
    },
    "invoice_generated": {
      "enabled": false
    }
  }
}
```

To send an event to a user:
**POST** `localhost:3000/events`

```json
{
  "eventId": "1",
  "userId": "123",
  "eventType": "item_shipped",
  "timestamp": "2025-07-28T21:59:00Z"
}
```

Output if sent:

```json
{
  "decision": "PROCESS_NOTIFICATION"
}
```

Output if declined:

```json
{
  "decision": "DO_NOT_NOTIFY",
  "reason": "DND_ACTIVE"
}
```

OR

```json
{
  "decision": "DO_NOT_NOTIFY",
  "reason": "USER_UNSUBSCRIBED_FROM_EVENT"
}
```

---

To check status of the app
**GET** `localhost:3000/health`
