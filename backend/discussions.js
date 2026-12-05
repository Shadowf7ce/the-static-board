const discussions = [
  {
    id: 'SB-001',
    title: 'Has anyone else been hearing a tone around 2:13 AM?',
    preview: 'It lasts for maybe ten seconds. Not loud enough to wake me up, but once I notice it, I can’t really ignore it.',
    body: 'I have been hearing the same tone for about a week now. It happens at approximately 2:13 AM and lasts for around ten seconds. It is low enough that I initially thought it was coming from outside. I recorded the room last night, but the recording does not seem to capture it clearly. Has anyone experienced something similar?',
    image: '/images/001.jpg',
    filename: 'room_frequency.jpg',
    fileSize: '1.8 MB',
    author: 'northbound',
    category: 'Audio',
    replies: 2,
    updated: '8 minutes ago',
    status: 'active',
    comments: [
      {
        author: 'signal_loss',
        time: '18 minutes ago',
        body: 'I have heard something similar, but never at a consistent time. Does the tone seem to come from one direction?'
      },
      {
        author: 'northbound',
        time: '8 minutes ago',
        body: 'Not that I can tell. It sounds like it is coming from somewhere inside the room.'
      }
    ]
  },
  {
    id: 'SB-002',
    title: 'The lights in the east building are on again',
    preview: 'The building has been empty for months. Same three windows, same time. I checked again this morning.',
    body: 'The east building has supposedly been empty for months. Three windows on the upper floor keep lighting up in the evening. I first noticed it last week. The same windows were lit again yesterday. I do not know whether the building has been occupied again or if there is another explanation.',
    image: '/images/002.jpg',
    filename: 'east_building_02.jpg',
    fileSize: '2.4 MB',
    author: 'windowwatcher',
    category: 'Observations',
    replies: 1,
    updated: '34 minutes ago',
    status: 'active',
    comments: [
      {
        author: 'lowfrequency',
        time: '34 minutes ago',
        body: 'Could be maintenance. Have you checked whether the building is actually still vacant?'
      }
    ]
  },
  {
    id: 'SB-003',
    title: 'A recording with an extra voice',
    preview: 'I recorded the room for background noise. There is something in the playback that I cannot hear in the original room.',
    body: 'I left a recorder running in an empty room for approximately twenty minutes. While listening back, I noticed what sounds like a second voice underneath the background noise. I have listened several times and cannot make out any words. It might just be interference.',
    image: '/images/003.jpg',
    filename: 'rec_004_final.jpg',
    fileSize: '3.1 MB',
    author: 'tapeindex',
    category: 'Audio',
    replies: 4,
    updated: '2 hours ago',
    status: 'unresolved',
    comments: [
      {
        author: 'northbound',
        time: '3 hours ago',
        body: 'Does the sound appear throughout the recording or only in one section?'
      },
      {
        author: 'tapeindex',
        time: '2 hours ago',
        body: 'Only in the middle. The rest sounds completely normal.'
      }
    ]
  },
  {
    id: 'SB-004',
    title: 'Old directory listing has a room that does not exist',
    preview: 'Found a scanned directory from 1998. One of the floor numbers does not match the current building layout.',
    body: 'I found an old scanned directory from 1998 while looking through archived documents. It lists a room on a floor that does not appear in the current building layout. The numbering on the surrounding floors is otherwise consistent.',
    image: '/images/004.jpg',
    filename: 'directory_scan_1998.jpg',
    fileSize: '846 KB',
    author: 'papertrail',
    category: 'Documents',
    replies: 19,
    updated: 'Yesterday',
    status: 'closed',
    comments: [
      {
        author: 'index_03',
        time: 'Yesterday',
        body: 'The building was renovated in the early 2000s. Could the room have been removed?'
      }
    ]
  },
  {
    id: 'SB-005',
    title: 'Something keeps appearing in the corner of these photos',
    preview: 'Three pictures taken on different days. Same spot, slightly different shape. Could be a reflection.',
    body: 'I took three photographs from roughly the same position on different days. There is a faint shape in the lower-right corner of each image. It changes slightly between photographs. I suspect it is a reflection, but I cannot identify the source.',
    image: '/images/005.jpg',
    filename: 'IMG_2081.jpg',
    fileSize: '2.7 MB',
    author: 'stillframe',
    category: 'Images',
    replies: 1,
    updated: 'Yesterday',
    status: 'new',
    comments: [
      {
        author: 'graincheck',
        time: 'Yesterday',
        body: 'Lens flare or something close to the camera would be my first guess.'
      }
    ]
  }
]

module.exports = discussions