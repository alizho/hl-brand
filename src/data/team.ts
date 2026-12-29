// The team, as on hardlaunch.company/about (from its Sanity Studio). Photos,
// silhouettes and avatars are in public/brand/team, named by id.

// Each role's color, for its label under a photo and its pill on the folder.
export const ROLES: Record<string, string> = {
  Founder: "#00aeff",
  "Chief of Staff": "#5b6cff",
  Growth: "#ff9331",
  Design: "#f5128c",
  Video: "#ff5636",
  Marketing: "#00c45a",
  Events: "#9a14f5",
};

// `tint` is the ink their portrait is printed in; `pastel` sits behind their
// avatar on the folder.
export type Teammate = { id: string; name: string; roles: string[]; tint: string; pastel: string; bio: string; likes: string[] };

export const team: Teammate[] = [
  {
    "id": "jacky",
    "name": "Jacky",
    "roles": [
      "Founder"
    ],
    "tint": "#52c1fb",
    "pastel": "#bae9ff",
    "bio": "As founder of Hard Launch, this is my life's work and I know I'll be hard launching companies and supporting founders for the rest of my life. I got here after trying every non-technical role out there and found launch is the only way to flex all those skills.",
    "likes": [
      "Pokemon (Eevee is my favorite)",
      "Trying new cafes!"
    ]
  },
  {
    "id": "lucas",
    "name": "Lucas",
    "roles": [
      "Growth",
      "Design"
    ],
    "tint": "#e6bd28",
    "pastel": "#fff0a0",
    "bio": "I flex across all things growth & design for the startups of Planet Hard Launch, but before that, I designed for YouTubers and bootstrapped a custom LEGO Minifigure business\n\nDesign is my way to inspire that little curl at the corner of your mouth when you smirk",
    "likes": [
      "Mountain goats",
      "Hopecore"
    ]
  },
  {
    "id": "carson",
    "name": "Carson",
    "roles": [
      "Video",
      "Marketing"
    ],
    "tint": "#1f4070",
    "pastel": "#bccbe0",
    "bio": "I joined Hard Launch in August 2026, and my ranges from events to video to marketing. I’m super passionate about all things that have to do with art. In my free time, I love to write, record, and perform music, both solo and with my band (@lebandtheband on Instagram)!",
    "likes": [
      "a devious 2 week minecraft phase",
      "ito en green teas"
    ]
  },
  {
    "id": "rylee",
    "name": "Rylee",
    "roles": [
      "Video"
    ],
    "tint": "#e25a9a",
    "pastel": "#ffc8e8",
    "bio": "I work on video & creative here at Hard Launch while studying Film at NYU Tisch! Inspired by many different mediums, I love to spend my time in the darkroom, directing short passion projects, and bringing the textures of the physical world into the stories we tell through our launches.",
    "likes": [
      "Shooting on 35mm",
      "My two mini goldendoodles named Laila and Daisy"
    ]
  },
  {
    "id": "sammi",
    "name": "Sammi",
    "roles": [
      "Events"
    ],
    "tint": "#4c6ac8",
    "pastel": "#d0d0ff",
    "bio": "hi! i’m sammi. i was raised in the bay area and i’m now a student in the world bachelor in business program where i study across LA, hong kong, and milan. i love journaling, traveling, and eating & sidequesting with my friends in my free time :)",
    "likes": [
      "my digi cam",
      "my instagram spam account"
    ]
  },
  {
    "id": "alicia",
    "name": "Alicia",
    "roles": [
      "Design"
    ],
    "tint": "#f05e5c",
    "pastel": "#ffc6c2",
    "bio": "I'm a designer with a computer science background and a love of art and creative coding! Grew up in the bay and am based in San Francisco, where I love to find cafes and bakeries to sit in for hours. I love to draw, play video games, and make stickers in my free time :p",
    "likes": [
      "Black sesame hojicha",
      "Silksong!"
    ]
  },
  {
    "id": "jadon",
    "name": "Jadon",
    "roles": [
      "Marketing",
      "Design"
    ],
    "tint": "#636363",
    "pastel": "#e0f7a6",
    "bio": "I started out making anime edits on Vine, then ran rollouts and visuals for Quavo, Lil Baby, and Kodak Black. I joined the Culture Visuals and built Mintlify's launch video process and multi-city out-of-home campaign. I pull from film, music, and the internet. I hate peeling apples.",
    "likes": [
      "Takoyaki",
      "Beautiful Thugger Girls"
    ]
  },
  {
    "id": "palak",
    "name": "Palak",
    "roles": [
      "Chief of Staff"
    ],
    "tint": "#6b4632",
    "pastel": "#ead8ca",
    "bio": "",
    "likes": []
  }
];
