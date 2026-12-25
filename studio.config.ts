// ─────────────────────────────────────────────────────────────
//  EVERYTHING THE STUDIO CAN CHANGE LIVES IN THIS ONE FILE.
//  Photos go in src/assets (see README.md).
//  "CONFIRM" marks anything we wrote for the pitch and the studio still has to check.
// ─────────────────────────────────────────────────────────────

export type Artist = {
  /** The page address, /artists/<slug>, and the start of the photo names in src/assets/work/ */
  slug: string;
  name: string;
  role: string;
  /** Four or more style tags, strongest first. Shown at the top of their page */
  tags: string[];
  /** One short line about the work, under their face on the front page */
  line: string;
  /** Two paragraphs for their page */
  about: [string, string];
  /** Photo in src/assets/people/ */
  photo: string;
  instagram?: string;
  /** How this artist takes bookings. Leave `url` out while their books are closed and fill in `reopens` (year-month-day) */
  booking: { url?: string; status: string; reopens?: string };
  /** Only shows if filled in, e.g. "$200 an hour" */
  hourlyRate?: string;
  /** Colour of the top of their page: "ink" | "wall" | "paper" */
  room: string;
  /** "skate" gives this artist's page the neon skateboard look */
  look?: "skate";
  /** Three photos across instead of four, kept smaller. For when the photos aren't very big */
  smallPhotos?: boolean;
};

const square = "https://book.squareup.com/appointments/bpdjzbrctwzdf1/location/LBMR902R7JG03/services";

export const studio = {
  /** Pitch preview: shows a bar on top and keeps Google away. Set by: "" once it's sold */
  preview: { by: "Meridian" },

  name: "Lords of Skintown",
  city: "Denver",
  street: "932 Inca Street",
  cityLine: "Denver, CO 80204",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=932+Inca+Street+Denver+CO+80204",
  directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=932+Inca+Street+Denver+CO+80204",
  instagram: "lordsofskintown",
  bookingUrl: square,

  /** Footer credit. The link is always nofollow. Leave url empty for plain text */
  credit: { name: "Meridian", url: "" },

  /** CONFIRM: tags and words were written from looking at the photos. Check them with each artist */
  artists: [
    {
      slug: "nate-gray",
      name: "Nate Gray",
      role: "Owner",
      tags: ["Black & grey realism", "Portraits", "Pet portraits", "Full sleeves", "Film & pop culture"],
      line: "Black and grey realism, portraits and full sleeves.",
      about: [
        "Nate’s portraits look back at you. He works in black and grey, and mostly in faces: film characters, angels, somebody you love, or the dog you love a bit more.",
        "Give him room and he gets better. A calf, a chest or a whole sleeve, built up over a few long sessions until the shading reads like a photograph. Bring every reference you have.",
      ],
      photo: "nate",
      instagram: "nategraytattoos",
      booking: { url: "mailto:nategraytattoos@gmail.com", status: "Books open" },
      room: "ink",
    },
    {
      slug: "katie",
      name: "Katie",
      role: "Owner",
      tags: ["Black & grey florals", "Neo-Japanese", "Illustrative", "Fine line", "Back & leg pieces"],
      line: "Big florals and tigers that follow the body.",
      about: [
        "Katie draws for the body first. Peonies run the length of a back, a tiger turns with a shoulder, a hawk opens across a chest. The tattoo hugs you, and it moves when you do.",
        "It’s soft, it’s bold, and it’s a little bit sexy. She goes big with florals and neo-Japanese pieces, then small with fine line. She splits her year between Denver, Salt Lake City and London.",
      ],
      photo: "katie",
      instagram: "kateinkorporated",
      booking: { status: "Books reopen February 2027", reopens: "2027-02-01" },
      room: "wall",
    },
    {
      slug: "riley-turner",
      name: "Riley Turner",
      role: "Artist",
      tags: ["Micro realism", "Fine line", "Black & grey", "Animals", "A little anime"],
      line: "Small tattoos with a silly amount of detail.",
      about: [
        "Riley puts a silly amount of detail into a very small space. A panther’s stare, a bear cub’s fur, a beetle with its wings out, all of it in black and grey.",
        "It’s micro realism with fine line around the edges, so it stays delicate up close and still reads from across the room. Mostly animals, some geometry, and now and then an anime panel.",
      ],
      photo: "riley",
      instagram: "turner_tattoos",
      booking: { url: "https://rileyturnertattoos.com", status: "Books open" },
      room: "paper",
      smallPhotos: true,
    },
    {
      // CONFIRM: we don't have this artist's name or handle yet
      slug: "fourth-artist",
      name: "Name here",
      role: "Artist",
      tags: ["Blackwork", "Dotwork", "Bold line", "Western", "Original flash"],
      line: "Cowboys, panthers and thick black lines.",
      about: [
        "Thick black lines, dotted shading and a bit of outlaw. He draws cowboys, panthers, roses and crying hearts on paper, then cuts every one out by hand.",
        "When the tattoo’s done, it gets its photo taken next to the drawing it came from. Take one off his flash wall, or ask him to draw you something new.",
      ],
      photo: "fourth",
      booking: { url: square, status: "Books open" },
      room: "ink",
      look: "skate",
    },
  ] satisfies Artist[],

  /** CONFIRM: the other three have no Instagram or photos yet. Add them to the list above when you have a name and a few pictures, then clear this line */
  others: { text: "Three more artists tattoo here too.", link: "Book them through the shop", url: square },

  /** What each tattoo is, where it is, and its style (CONFIRM: named from the photos). The number matches the photo name in src/assets/work/. Leave the place "" if you'd rather not say */
  work: {
    "nate-gray": [
      ["Scissorhands", "Arm", "Portrait"], ["Archangel and spear", "Arm", "Black & grey realism"], ["Wolf and mountains", "Upper arm", "Black & grey realism"], ["Golden retriever", "Forearm", "Pet portrait"], ["Samurai", "Arm", "Black & grey realism"], ["Eagle and sun", "Chest", "Black & grey realism"],
      ["Witch-king", "Forearm", "Black & grey realism"], ["Man in a ball cap", "", "Portrait"], ["Angel", "Behind the ear", "Black & grey realism"], ["Castle", "", "Black & grey realism"], ["Portrait", "Forearm", "Portrait"], ["Greyhound", "Thigh", "Pet portrait"],
      ["Gotham sleeve", "Leg", "Black & grey realism"], ["Rose", "Forearm", "Floral"], ["Sacred heart and candle", "Forearm", "Black & grey realism"], ["Man in uniform", "Hand", "Portrait"], ["Headdress skull", "", "Black & grey realism"], ["Blindfold", "Forearm", "Black & grey realism"],
      ["Man with a bird", "Calf", "Portrait"], ["Warrior sleeve", "Arm and hand", "Black & grey realism"], ["Dragon and flower sleeve", "Arm", "Neo-Japanese"], ["The guitarist", "Calf", "Black & grey realism"], ["Baby portrait", "Chest", "Portrait"],
    ],
    "katie": [
      ["Peonies", "Back", "Floral"], ["Tiger", "Upper arm", "Neo-Japanese"], ["Hawk", "Chest", "Illustrative"], ["Peony leg sleeve", "Leg", "Floral"], ["Dragon and tiger", "Back", "Neo-Japanese"], ["Peonies", "Thigh", "Floral"],
      ["Dragon sleeve", "Arm", "Neo-Japanese"], ["Standing tiger", "Lower back", "Illustrative"], ["Climbing tiger", "Back", "Neo-Japanese"], ["Peonies", "Leg", "Floral"], ["Flower sleeve", "Arm", "Floral"], ["Blossom", "Stomach", "Floral"],
      ["Bird in the branches", "Forearm", "Illustrative"], ["Roses", "Back", "Floral"], ["Chrysanthemum", "Stomach", "Floral"], ["Butterfly", "Thigh", "Illustrative"], ["Magnolias", "Arm", "Floral"], ["Swallows", "Back", "Fine line"],
      ["Patchwork sleeve", "Arm", "Fine line"], ["Peonies", "Thigh", "Floral"],
    ],
    "riley-turner": [
      ["Panther", "", "Micro realism"], ["Bear cub", "Forearm", "Micro realism"], ["Leopard", "Thigh", "Micro realism"], ["Stag skull", "", "Fine line"], ["Beetle", "", "Micro realism"], ["Anime panel", "Calf", "Anime"],
    ],
    "fourth-artist": [
      ["Swallow", "Leg", "Blackwork"], ["Bandana skull", "Calf", "Blackwork"], ["Cowboy bulldogs", "Thigh", "Blackwork"], ["Rose", "Thigh", "Blackwork"], ["Spiderweb rose", "", "Blackwork"], ["Flower panther", "", "Blackwork"],
      ["Star cowgirl", "Arm", "Blackwork"], ["Cow-print panther", "Upper arm", "Blackwork"], ["Rider", "Leg", "Blackwork"], ["Flower face", "Calf", "Blackwork"], ["Crying heart", "Leg", "Blackwork"], ["Guard dog", "Thigh", "Blackwork"],
      ["Knife", "Ankle", "Blackwork"], ["Scarf and shades", "Leg", "Blackwork"], ["Cowboy", "Leg", "Blackwork"], ["Helmet skull", "Thigh", "Blackwork"], ["Butterfly", "Forearm", "Blackwork"], ["Longhorn skull", "", "Blackwork"],
      ["Panther", "", "Blackwork"], ["Dragon dagger", "", "Blackwork"], ["Snake and mushrooms", "Forearm", "Blackwork"], ["Lover", "Arm", "Blackwork"], ["Smoking cowboy", "Thigh", "Blackwork"], ["Lightning cowboy", "Calf", "Blackwork"],
    ],
  } as Record<string, [string, string, string][]>,

  /** Getting there. Checked 23 December 2026 on Google Maps and rtd-denver.com. Routes change a few times a year */
  travel: {
    where: "Between 9th and 10th, one block east of Santa Fe Drive. Brick building, black door, two white hands drawn on the glass.",
    train: "The C and E lines both stop at 10th & Osage. From there it’s an 11 minute walk, straight down 10th.",
    live: "https://app.rtd-denver.com/",
  },

  /**
   * THE FLASH WALL. One line per design, newest first. There's no limit: the wall just gets longer.
   * image: a cut-out in src/assets/flash/
   * skin:  once it's been claimed and tattooed, name the photo and it goes up in place of the paper
   */
  flash: [
    { image: "swallow", title: "Swallow", artist: "fourth-artist", skin: "fourth-artist-01" },
    { image: "knife", title: "Knife", artist: "fourth-artist", skin: "fourth-artist-13" },
    { image: "butterfly", title: "Butterfly", artist: "fourth-artist", skin: "fourth-artist-17" },
    { image: "cobra", title: "Cobra", artist: "fourth-artist", skin: "skin-cobra" },
    { image: "daisy-stars", title: "Daisy", artist: "fourth-artist" },
    { image: "rider", title: "Rider", artist: "fourth-artist", skin: "fourth-artist-09" },
    { image: "cactus", title: "Cactus", artist: "fourth-artist" },
    { image: "smoking-queen", title: "Smoking queen", artist: "fourth-artist" },
    { image: "cicada", title: "Cicada", artist: "fourth-artist", skin: "skin-cicada" },
    { image: "dead-mans-hand", title: "Joker’s hand", artist: "fourth-artist" },
    { image: "helmet", title: "Helmet skull", artist: "fourth-artist", skin: "fourth-artist-16" },
    { image: "storm-head", title: "Storm head", artist: "fourth-artist" },
    { image: "flower-face", title: "Flower face", artist: "fourth-artist", skin: "fourth-artist-10" },
    { image: "cowgirl", title: "Cowgirl", artist: "fourth-artist" },
    { image: "skull-bandana", title: "Bandana skull", artist: "fourth-artist", skin: "fourth-artist-02" },
    { image: "stitched-face", title: "Stitched face", artist: "fourth-artist" },
    { image: "cowgirl-star", title: "Star cowgirl", artist: "fourth-artist", skin: "fourth-artist-07" },
    { image: "outlaws", title: "Outlaws", artist: "fourth-artist" },
    { image: "cowboy-skull", title: "Cowboy skull", artist: "fourth-artist" },
    { image: "crying-heart", title: "Crying heart", artist: "fourth-artist", skin: "fourth-artist-11" },
  ] as { image: string; title: string; artist: string; skin?: string }[],

  /** CONFIRM: these are the usual answers. Check each one with the studio before it goes live */
  steps: [
    { title: "Pick your person", body: "Seven artists to choose from. Find the one whose work already looks like your idea." },
    { title: "Send the idea", body: "Tell them what, where and how big. Photos help. They’ll quote you once they know the size and the detail." },
    { title: "Put down a deposit", body: "That holds your day, or takes a flash design off the wall so nobody else gets it." },
  ],
  faq: [
    { q: "How much will it cost?", a: "It depends on the size, the spot and the detail, so there’s no price list. Your artist will quote you before you book anything." },
    { q: "Can I change a flash design?", a: "Small things, usually yes. Ask when you claim it." },
    { q: "What if I need to move my day?", a: "Tell your artist as early as you can. With enough notice your deposit moves with you." },
    { q: "How old do I have to be?", a: "Eighteen, with a photo ID. In Colorado an artist can’t tattoo anyone younger without a parent or guardian’s permission, and it’s up to the shop whether they’ll do it at all. Ask first." },
  ],

  guests: {
    /** Checked December 2026 on denvergov.org */
    license: { text: "You’ll need a Denver body artist license to tattoo here. If you don’t have one yet, sort it out before you book your trip.", link: "How to get one", url: "https://denvergov.org/Government/Agencies-Departments-Offices/Agencies-Departments-Offices-Directory/Business-Licensing/Business-licenses/Body-artist" },
    /** Add a line for each visit: { name, from, dates, instagram }. Empty shows the "nobody booked in" note */
    visiting: [] as { name: string; from: string; dates: string; instagram?: string }[],
    /** Where the form sends to (Formspree, Web3Forms). Empty means the form only pretends to send */
    formEndpoint: "",
  },
};
