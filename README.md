# Lorem Ipsum

## ChatGPT generated baseplate for a full stack application

for use in hackathons

## Usage

1. First you gotta make a firebase project
2. Add an authentication, and make it Email/Password
3. Then you gotta add a firestore database, with a collection called notes
4. In your rules, make it like this
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /notes/{noteId} {
      allow read: if request.auth != null && request.auth.uid == resource.data.ownerId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.ownerId;
    }
  }
}
```
5. Then in indexes, add an index for notes, with three fields.
    1. ownerId (ascending)
    2. createdAt (descending)
    3. \_\_name\_\_ (descending)
6. Wait for the indexes and stuff to load into firebase, will take a minute
7. Now clone this project and do `npm i`
8. Be sure to add your firebase token stuff in `App.js`
9. do npm start to run it and voilla
10. Code the actual stuff and redesign it to make it hackathon worthy! 🫡

## Credits

ChatGPT 5: Code

Geo: Debugging and Instructions :)