// One observed incident per module. The questions are for reasoning, not grading.
course.incidents = {
  3: {
    timeline: ['02:59 · 5 chat Pods', '03:00 · one vanishes', '03:02 · a new name'],
    have:['Five live copies','A beta chat import','Expiring test chats','A new worker'],
    goals:['Keep chats available','Avoid duplicate imports','Collect logs on each worker'],
    questions:['Which number would you check after a crash?', 'What would tell you to stop importing?', 'How would you remember the nightly cleanup?', 'What needs to happen when a worker joins?']
  },
  4: {
    timeline: ['5 copies answering', 'v3 needs a download', 'Chats still arriving'],
    have:['Five healthy v2 Pods','One free slot','A 2 GB model','A test chat'],
    goals:['Keep five available','Test the first v3 reply','Recover if replies break'],
    questions:['Where would you start the first v3 copy?', 'When is it safe to retire one v2 copy?', 'How would you check that replies still make sense?', 'What would you keep to undo the change?']
  },
  5: {
    timeline: ['One v3 build','Two events','Different greetings'],
    have:['An existing image','A welcome message','A private invite code','A status page'],
    goals:['Reuse one build','Keep invitations private','Limit what the page can change'],
    questions:['Which values change between events?', 'Where could the app read them at startup?', 'Who should be able to read the invite?', 'What should the status page be allowed to do?']
  },
  6: {
    timeline: ['Preview calls old address','Pod replaced','New address · no reply'],
    have:['An old Pod IP','Two ready copies','A public launch link','A test caller'],
    goals:['Keep one stable address','Route the chat link','Block unintended callers'],
    questions:['What should the preview page remember instead of one Pod IP?', 'How could you identify healthy chat copies?', 'Where should a request for /chat go?', 'Who should be allowed to contact the app?']
  },
  7: {
    timeline: ['Yesterday · saved','Pod replaced','Today · history empty'],
    have:['One saved chat','A working link','A new Pod name','An empty history page'],
    goals:['Find the lost file','Keep it through replacement','Verify with a test message'],
    questions:['Does a working link prove the old file exists?', 'What was removed along with the old Pod?', 'Where could you keep a file independently?', 'How would you prove a replacement read the original?']
  },
  8: {
    timeline: ['Question received','App restarts','No reply'],
    have:['A request time','A working history page','An app and a shipper','A rising restart count'],
    goals:['Find the failed container','Restore replies','Avoid repeating the outage'],
    questions:['Which evidence ties the request to one Pod?', 'Which program would you inspect first?', 'Where would you look if the program already restarted?', 'What would you test before declaring recovery?']
  },
  9: {
    timeline: ['New teammate','Empty practice space','Two web copies requested'],
    have:['A disposable cluster','A public web image','A test client','No live user data'],
    goals:['Start two ready copies','Connect through one name','Leave the cluster clean'],
    questions:['How will you verify the target cluster?', 'What should replace a deleted web Pod?', 'How can the client find both copies?', 'Which evidence will you save before cleanup?']
  }
};
