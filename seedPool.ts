/**
 * SEED SONG POOL
 * 
 * Each entry has a Spotify track ID, decade, genre tag, and approximate difficulty (1-5).
 * Difficulty 1 = very popular (easy), 5 = obscure (hard).
 * The app will fetch full track metadata from Spotify at game start and filter for preview_url availability.
 * 
 * HOW TO EXPAND: Add more entries below with valid Spotify track IDs.
 * Find track IDs by right-clicking a song in Spotify → Share → Copy Spotify URI → extract the ID after "spotify:track:"
 */

export interface SeedTrack {
  spotifyId: string;
  decade: '80s' | '90s' | '2000s' | '2010s' | '2020s';
  genre: 'Rock' | 'Pop' | 'Hip-Hop' | 'R&B' | 'Country' | 'EDM' | 'Alternative' | 'Latin' | 'Metal' | 'Soul';
  difficulty: 1 | 2 | 3 | 4 | 5;
}

const seedPool: SeedTrack[] = [
  // ===== 80s ROCK =====
  { spotifyId: '4bHsxqR3GMrXTxEPLuK5ue', decade: '80s', genre: 'Rock', difficulty: 1 }, // Don't Stop Believin' - Journey
  { spotifyId: '7lQWRAjyhTpCWFC5U2f2z4', decade: '80s', genre: 'Rock', difficulty: 1 }, // Livin' on a Prayer - Bon Jovi
  { spotifyId: '37ZJ0p5Jm13JPevGcx4SkF', decade: '80s', genre: 'Rock', difficulty: 2 }, // Enter Sandman - Metallica (late 80s/early 90s vibe)
  { spotifyId: '3VEaKfMpn2JFqGK4Mfyajr', decade: '80s', genre: 'Rock', difficulty: 2 }, // Sweet Child O' Mine - Guns N' Roses
  { spotifyId: '0NeJnV2yvGi3t5sMI1hID4', decade: '80s', genre: 'Rock', difficulty: 3 }, // Here I Go Again - Whitesnake
  { spotifyId: '1j4BRvlMnPMBOmjMftJd1c', decade: '80s', genre: 'Rock', difficulty: 3 }, // Pour Some Sugar on Me - Def Leppard
  { spotifyId: '3FGo7FBsoGi8JFDpceLtEk', decade: '80s', genre: 'Rock', difficulty: 4 }, // 867-5309/Jenny - Tommy Tutone
  { spotifyId: '3FcgNKsZSoRsleyBPb1pEL', decade: '80s', genre: 'Rock', difficulty: 4 }, // Cum On Feel the Noize - Quiet Riot
  { spotifyId: '7ccI9cSgfPjJNEU38SDfon', decade: '80s', genre: 'Rock', difficulty: 5 }, // Round and Round - Ratt

  // ===== 80s POP =====
  { spotifyId: '4RvWPyQ5RL0ao9LPZeSouE', decade: '80s', genre: 'Pop', difficulty: 1 }, // Like a Prayer - Madonna
  { spotifyId: '2grjqo0Frpf2okIBiifQKs', decade: '80s', genre: 'Pop', difficulty: 1 }, // Take on Me - a-ha
  { spotifyId: '3FmAUR4SPWo3gy0YIKmckI', decade: '80s', genre: 'Pop', difficulty: 2 }, // Wake Me Up Before You Go-Go - Wham!
  { spotifyId: '5ChkMS8OtdzJeqyybCc9R5', decade: '80s', genre: 'Pop', difficulty: 2 }, // Billie Jean - Michael Jackson
  { spotifyId: '1SJ4ycWow4yz6z4oFz8NAG', decade: '80s', genre: 'Pop', difficulty: 3 }, // Girls Just Want to Have Fun - Cyndi Lauper
  { spotifyId: '2CEgGE6aESpnmtfiZwYlbV', decade: '80s', genre: 'Pop', difficulty: 3 }, // Everybody Wants to Rule the World - Tears for Fears
  { spotifyId: '6TRZHrzmrfBz4oDDMiByaO', decade: '80s', genre: 'Pop', difficulty: 4 }, // Total Eclipse of the Heart - Bonnie Tyler
  { spotifyId: '0zKbDrEXKpnExhGQRe9dxt', decade: '80s', genre: 'Pop', difficulty: 5 }, // I Ran (So Far Away) - A Flock of Seagulls

  // ===== 90s ROCK =====
  { spotifyId: '5UWwZ5lm5PKu6eKsHAGxOk', decade: '90s', genre: 'Rock', difficulty: 1 }, // Smells Like Teen Spirit - Nirvana
  { spotifyId: '3MODES4TNtygekLl146Dxd', decade: '90s', genre: 'Rock', difficulty: 1 }, // Wonderwall - Oasis
  { spotifyId: '3n3Ppam7vgaVa1iaRUc9Lp', decade: '90s', genre: 'Rock', difficulty: 2 }, // Mr. Brightside - The Killers
  { spotifyId: '3cfOd4CMv2snFaKAnMdnvK', decade: '90s', genre: 'Rock', difficulty: 2 }, // Under the Bridge - Red Hot Chili Peppers
  { spotifyId: '1hKdDCpiI9mqz1jVHRKG0E', decade: '90s', genre: 'Rock', difficulty: 3 }, // Creep - Radiohead
  { spotifyId: '6SRiLEiJqMAAF5IYBDiIyQ', decade: '90s', genre: 'Rock', difficulty: 3 }, // Zombie - The Cranberries
  { spotifyId: '4gMgiXfqyzZLMhsksGmbQV', decade: '90s', genre: 'Rock', difficulty: 4 }, // Basket Case - Green Day
  { spotifyId: '39Yp9wwQiSRIDOvrVg99ce', decade: '90s', genre: 'Rock', difficulty: 5 }, // 1979 - Smashing Pumpkins

  // ===== 90s HIP-HOP =====
  { spotifyId: '7KwZNVEaqikRSBKrqNa4VT', decade: '90s', genre: 'Hip-Hop', difficulty: 1 }, // Juicy - Notorious B.I.G.
  { spotifyId: '6or1bKJiZ06IlK0vFvY75k', decade: '90s', genre: 'Hip-Hop', difficulty: 1 }, // Nuthin' but a 'G' Thang - Dr. Dre
  { spotifyId: '7wdzLmRMRfCHvaEVnkPECx', decade: '90s', genre: 'Hip-Hop', difficulty: 2 }, // Jump Around - House of Pain
  { spotifyId: '3yfqSUWxFvZELEM4PmlwIR', decade: '90s', genre: 'Hip-Hop', difficulty: 2 }, // California Love - 2Pac
  { spotifyId: '3E7dfMvvCLUddWissuqMwr', decade: '90s', genre: 'Hip-Hop', difficulty: 3 }, // C.R.E.A.M. - Wu-Tang Clan
  { spotifyId: '4VXIryQMWpIdGoMR2hvHJg', decade: '90s', genre: 'Hip-Hop', difficulty: 4 }, // Shook Ones Pt. II - Mobb Deep
  { spotifyId: '7oOOI85fVQvhJVHdxCjGbQ', decade: '90s', genre: 'Hip-Hop', difficulty: 5 }, // Electric Relaxation - A Tribe Called Quest

  // ===== 90s POP =====
  { spotifyId: '6epn3r7S14KUqlReYr77hA', decade: '90s', genre: 'Pop', difficulty: 1 }, // ...Baby One More Time - Britney Spears
  { spotifyId: '1Je1IMUlBXcx1Fz0WE7oPT', decade: '90s', genre: 'Pop', difficulty: 1 }, // Wannabe - Spice Girls
  { spotifyId: '1p80LdxRV74UKvL8gnD7ky', decade: '90s', genre: 'Pop', difficulty: 2 }, // MMMBop - Hanson
  { spotifyId: '2goLsvvODILDzeeiT4dAoR', decade: '90s', genre: 'Pop', difficulty: 2 }, // No Scrubs - TLC
  { spotifyId: '3Vn9oCZbdDEMfFKgsRNR5C', decade: '90s', genre: 'Pop', difficulty: 3 }, // Torn - Natalie Imbruglia
  { spotifyId: '5Ho1UltBa46bT2f0rApgDw', decade: '90s', genre: 'Pop', difficulty: 4 }, // Iris - Goo Goo Dolls
  { spotifyId: '1qDrWA6lyx8cLECdZE7TV7', decade: '90s', genre: 'Pop', difficulty: 5 }, // Kiss Me - Sixpence None the Richer

  // ===== 2000s POP =====
  { spotifyId: '1AWQoqb9bSvzTjaLralEkT', decade: '2000s', genre: 'Pop', difficulty: 1 }, // Toxic - Britney Spears
  { spotifyId: '3xrn9i8zhNZsTtcoWgQEOm', decade: '2000s', genre: 'Pop', difficulty: 1 }, // Crazy in Love - Beyoncé
  { spotifyId: '6habFhsceJGFjGH2bmmSuD', decade: '2000s', genre: 'Pop', difficulty: 2 }, // Since U Been Gone - Kelly Clarkson
  { spotifyId: '2tUBqZG2AbRi7Q0BIrVrEj', decade: '2000s', genre: 'Pop', difficulty: 2 }, // Mr. Brightside - The Killers
  { spotifyId: '4k6Uh1HXdhtusDW5y8Gbvy', decade: '2000s', genre: 'Pop', difficulty: 3 }, // Hey Ya! - OutKast
  { spotifyId: '6cx06DFPPHchuUAcTxznu9', decade: '2000s', genre: 'Pop', difficulty: 3 }, // Maps - Yeah Yeah Yeahs
  { spotifyId: '3AhXZa8sUQht0UEdBJgpGc', decade: '2000s', genre: 'Pop', difficulty: 4 }, // Like a G6 - Far East Movement
  { spotifyId: '7GhIk7Il098yCjg4BQjzvb', decade: '2000s', genre: 'Pop', difficulty: 5 }, // Young Folks - Peter Bjorn and John

  // ===== 2000s HIP-HOP =====
  { spotifyId: '2FDTHlrBguDtR8bjzBBkBM', decade: '2000s', genre: 'Hip-Hop', difficulty: 1 }, // In Da Club - 50 Cent
  { spotifyId: '7KXjTSCq5nL1LoYtL7XAwS', decade: '2000s', genre: 'Hip-Hop', difficulty: 1 }, // HUMBLE. - Kendrick Lamar
  { spotifyId: '2d8cLSfCalMaIhBoFKFMVa', decade: '2000s', genre: 'Hip-Hop', difficulty: 2 }, // Lose Yourself - Eminem
  { spotifyId: '2H7PHVdQ3mXqEHXcvclTB0', decade: '2000s', genre: 'Hip-Hop', difficulty: 3 }, // Gold Digger - Kanye West
  { spotifyId: '0trHOzAhNpGCsGBEu7dOJo', decade: '2000s', genre: 'Hip-Hop', difficulty: 4 }, // Dirt Off Your Shoulder - Jay-Z
  { spotifyId: '6GG73Jik4jUlQCkKg9JuGO', decade: '2000s', genre: 'Hip-Hop', difficulty: 5 }, // Runnin' - The Pharcyde

  // ===== 2000s ROCK =====
  { spotifyId: '0pQskrTITgmCMyr85tb9qq', decade: '2000s', genre: 'Rock', difficulty: 1 }, // Boulevard of Broken Dreams - Green Day
  { spotifyId: '7BKLCZ1jbUBVqRi2FVlTVw', decade: '2000s', genre: 'Rock', difficulty: 2 }, // Chop Suey! - System of a Down
  { spotifyId: '4CeeEOM32jQcH3eN9Q2dGj', decade: '2000s', genre: 'Rock', difficulty: 2 }, // Somebody That I Used to Know - Gotye
  { spotifyId: '6nTiIhLmQ3FWhvrGafw2zj', decade: '2000s', genre: 'Rock', difficulty: 3 }, // The Middle - Jimmy Eat World
  { spotifyId: '05wIrZSwuaVWhcv5FfqeH0', decade: '2000s', genre: 'Rock', difficulty: 4 }, // Take Me Out - Franz Ferdinand

  // ===== 2010s POP =====
  { spotifyId: '6UelLqGlWMcVH1E5c4H7lY', decade: '2010s', genre: 'Pop', difficulty: 1 }, // Uptown Funk - Mark Ronson ft. Bruno Mars
  { spotifyId: '60nZcImufyMA1MKQY3dcCH', decade: '2010s', genre: 'Pop', difficulty: 1 }, // Happy - Pharrell Williams
  { spotifyId: '1rfofaqEpACxVEHIZBJe6W', decade: '2010s', genre: 'Pop', difficulty: 1 }, // Rolling in the Deep - Adele
  { spotifyId: '0VjIjW4GlUZAMYd2vXMi3b', decade: '2010s', genre: 'Pop', difficulty: 2 }, // Blinding Lights - The Weeknd
  { spotifyId: '2Fxmhks0bxGSBdJ92vM42m', decade: '2010s', genre: 'Pop', difficulty: 2 }, // bad guy - Billie Eilish
  { spotifyId: '7qiZfU4dY1lWllzX7mPBI3', decade: '2010s', genre: 'Pop', difficulty: 2 }, // Shape of You - Ed Sheeran
  { spotifyId: '2tnVG71enUj33Ic2nFN6kZ', decade: '2010s', genre: 'Pop', difficulty: 3 }, // Somebody That I Used to Know - Gotye
  { spotifyId: '6MWtB6iiXyIwun0YzU6DFP', decade: '2010s', genre: 'Pop', difficulty: 3 }, // Levitating - Dua Lipa
  { spotifyId: '3xKsf9qdS1CyvXSMEid6g8', decade: '2010s', genre: 'Pop', difficulty: 4 }, // Royals - Lorde
  { spotifyId: '6RUKPb4LETWmmr3iAEQktW', decade: '2010s', genre: 'Pop', difficulty: 5 }, // Electric Feel - MGMT

  // ===== 2010s HIP-HOP =====
  { spotifyId: '20I6sIOMTCkB6w7ryTQ03t', decade: '2010s', genre: 'Hip-Hop', difficulty: 1 }, // God's Plan - Drake
  { spotifyId: '3KkXRkHbMCARz0aVfEt68P', decade: '2010s', genre: 'Hip-Hop', difficulty: 1 }, // Sunflower - Post Malone, Swae Lee
  { spotifyId: '7GX5flRQZVHRAGd6B4TmDO', decade: '2010s', genre: 'Hip-Hop', difficulty: 2 }, // SICKO MODE - Travis Scott
  { spotifyId: '3DamFFqW32WihKkTVlwTYQ', decade: '2010s', genre: 'Hip-Hop', difficulty: 2 }, // Rockstar - Post Malone ft DaBaby
  { spotifyId: '3bidbhpOYeV4knp8AIu8Xn', decade: '2010s', genre: 'Hip-Hop', difficulty: 3 }, // Alright - Kendrick Lamar
  { spotifyId: '5HCyWlXZPP0y6Gqq8TgA20', decade: '2010s', genre: 'Hip-Hop', difficulty: 4 }, // LOVE. - Kendrick Lamar

  // ===== 2010s EDM =====
  { spotifyId: '4JpKVNYnVcJ8tuMKjAj50A', decade: '2010s', genre: 'EDM', difficulty: 1 }, // Wake Me Up - Avicii
  { spotifyId: '6FsmQLtp0gdkFMHBkJIGxl', decade: '2010s', genre: 'EDM', difficulty: 1 }, // Lean On - Major Lazer
  { spotifyId: '0DiWol3AO6WpXZgp0goxAV', decade: '2010s', genre: 'EDM', difficulty: 2 }, // Don't Let Me Down - The Chainsmokers
  { spotifyId: '32OlwWuMpZ6b0aN2RZOeMS', decade: '2010s', genre: 'EDM', difficulty: 2 }, // Closer - The Chainsmokers ft Halsey
  { spotifyId: '3cHyrEgdyYRjgJKSOiOtcS', decade: '2010s', genre: 'EDM', difficulty: 3 }, // Titanium - David Guetta ft Sia
  { spotifyId: '6nek1Nin9q48AVZcWs9e9D', decade: '2010s', genre: 'EDM', difficulty: 3 }, // Levels - Avicii
  { spotifyId: '5FGUzMnrIqZuJetvtJGbJf', decade: '2010s', genre: 'EDM', difficulty: 4 }, // Strobe - deadmau5

  // ===== 2010s R&B =====
  { spotifyId: '3ee8Jmje8o58CHK66QrVC2', decade: '2010s', genre: 'R&B', difficulty: 1 }, // Thinking Out Loud - Ed Sheeran
  { spotifyId: '0e7ipj03S05BNilyu5bRzt', decade: '2010s', genre: 'R&B', difficulty: 2 }, // Earned It - The Weeknd
  { spotifyId: '7MXVkk9YMctg93PPG4ydY1', decade: '2010s', genre: 'R&B', difficulty: 2 }, // Call Me Maybe - Carly Rae Jepsen (pop-crossover)
  { spotifyId: '3xo9COiAPzfNzyDGjDTIfo', decade: '2010s', genre: 'R&B', difficulty: 3 }, // Best Part - Daniel Caesar ft H.E.R.
  { spotifyId: '4hdV2mGkBaOLG0qlJPvbcm', decade: '2010s', genre: 'R&B', difficulty: 4 }, // Redbone - Childish Gambino
  { spotifyId: '7rN3Agir6FaZNfhf5V7mfN', decade: '2010s', genre: 'R&B', difficulty: 5 }, // Often - The Weeknd

  // ===== 2020s POP =====
  { spotifyId: '3Wrjm47oTz2sjIgck11l5e', decade: '2020s', genre: 'Pop', difficulty: 1 }, // good 4 u - Olivia Rodrigo
  { spotifyId: '5Odq8ohlgIbQKMZivbWkEo', decade: '2020s', genre: 'Pop', difficulty: 1 }, // As It Was - Harry Styles
  { spotifyId: '0yLdNVWF3Srea0uzk55zFn', decade: '2020s', genre: 'Pop', difficulty: 2 }, // Flowers - Miley Cyrus
  { spotifyId: '3rUGC1vUpkDG9CZFHMur1t', decade: '2020s', genre: 'Pop', difficulty: 2 }, // Anti-Hero - Taylor Swift
  { spotifyId: '5cNgVOkGMJsWKmnBPe6bCk', decade: '2020s', genre: 'Pop', difficulty: 3 }, // Vampire - Olivia Rodrigo
  { spotifyId: '4Dvkj6JhhA12EX05fT7y2e', decade: '2020s', genre: 'Pop', difficulty: 3 }, // As It Was - Harry Styles
  { spotifyId: '7x9aauaA9cu6tyfpHnqDLo', decade: '2020s', genre: 'Pop', difficulty: 4 }, // Espresso - Sabrina Carpenter

  // ===== 2020s HIP-HOP =====
  { spotifyId: '3LtpKP5abr2qqjunvjlX5i', decade: '2020s', genre: 'Hip-Hop', difficulty: 1 }, // Industry Baby - Lil Nas X
  { spotifyId: '39Yp9wwQiSRIDOvrVg99ce', decade: '2020s', genre: 'Hip-Hop', difficulty: 2 }, // First Class - Jack Harlow
  { spotifyId: '4fouWK6XVHhzl78KzQ1UjL', decade: '2020s', genre: 'Hip-Hop', difficulty: 3 }, // Wait For U - Future ft Drake
  { spotifyId: '2dHHgzDwk4BJdSMN8SKP5H', decade: '2020s', genre: 'Hip-Hop', difficulty: 4 }, // Rich Flex - Drake, 21 Savage

  // ===== 2020s R&B =====
  { spotifyId: '5IgjP7X4th6nMNDh4akUYb', decade: '2020s', genre: 'R&B', difficulty: 1 }, // Peaches - Justin Bieber
  { spotifyId: '2LBqCSwhJGcFQeTHMVGwy3', decade: '2020s', genre: 'R&B', difficulty: 2 }, // Kiss Me More - Doja Cat ft SZA
  { spotifyId: '3USxtqRwSYz57Ewm6wWRMp', decade: '2020s', genre: 'R&B', difficulty: 3 }, // Snooze - SZA
  { spotifyId: '6tNQ70jh4OwmPGpYy6R2o9', decade: '2020s', genre: 'R&B', difficulty: 4 }, // Kill Bill - SZA

  // ===== 2000s R&B =====
  { spotifyId: '1g2SIEhfZoMBCmrMGMRi4B', decade: '2000s', genre: 'R&B', difficulty: 1 }, // No One - Alicia Keys
  { spotifyId: '4kLNWYlsMpu78YLIsnxwAn', decade: '2000s', genre: 'R&B', difficulty: 2 }, // Irreplaceable - Beyoncé
  { spotifyId: '7sO5G9EABYOXQKNPZiYrpE', decade: '2000s', genre: 'R&B', difficulty: 2 }, // Yeah! - Usher
  { spotifyId: '7eBpUuPnDTMiR2VO13CLXF', decade: '2000s', genre: 'R&B', difficulty: 3 }, // Umbrella - Rihanna

  // ===== 80s R&B / SOUL =====
  { spotifyId: '46eu3SBuFCXWsPT39Yg3tJ', decade: '80s', genre: 'R&B', difficulty: 1 }, // I Wanna Dance with Somebody - Whitney Houston
  { spotifyId: '2zYzyRzz6pRmhPzyfMEC8s', decade: '80s', genre: 'R&B', difficulty: 2 }, // Kiss - Prince
  { spotifyId: '3C7RbH6Dj2OMfactVrEXYp', decade: '80s', genre: 'R&B', difficulty: 3 }, // When Doves Cry - Prince

  // ===== 2010s ALTERNATIVE =====
  { spotifyId: '2nLtzopw4rPReszdYBJU6h', decade: '2010s', genre: 'Alternative', difficulty: 1 }, // Stressed Out - twenty one pilots
  { spotifyId: '5p7ujcrUXASCNwRaWNHR1C', decade: '2010s', genre: 'Alternative', difficulty: 2 }, // Do I Wanna Know? - Arctic Monkeys
  { spotifyId: '3a1lNhkSLSkpJE4MSHpDu9', decade: '2010s', genre: 'Alternative', difficulty: 3 }, // Feel It Still - Portugal. The Man
  { spotifyId: '1mea3bSkSGXuIRvnWJo9Id', decade: '2010s', genre: 'Alternative', difficulty: 4 }, // Tongue Tied - Grouplove

  // ===== 2000s ALTERNATIVE =====
  { spotifyId: '4BP3uh0hFLFRb5cjsgLqDh', decade: '2000s', genre: 'Alternative', difficulty: 1 }, // Clocks - Coldplay
  { spotifyId: '0GONea6G2XdnhWDANG202u', decade: '2000s', genre: 'Alternative', difficulty: 2 }, // Use Somebody - Kings of Leon
  { spotifyId: '5VhjMCDV8PPJn1vLJJO1pY', decade: '2000s', genre: 'Alternative', difficulty: 3 }, // Such Great Heights - The Postal Service

  // ===== 90s ALTERNATIVE =====
  { spotifyId: '6GGSMmvjJLNme89GwL53Wt', decade: '90s', genre: 'Alternative', difficulty: 1 }, // Karma Police - Radiohead
  { spotifyId: '4CsGBECVBCeapUnIPMuQia', decade: '90s', genre: 'Alternative', difficulty: 2 }, // Loser - Beck
  { spotifyId: '3TkSFiRtyBrzMFJy8S4DVi', decade: '90s', genre: 'Alternative', difficulty: 3 }, // Fake Plastic Trees - Radiohead

  // ===== 2010s COUNTRY =====
  { spotifyId: '4B0JvthVoAAuygILe3n4Bs', decade: '2010s', genre: 'Country', difficulty: 1 }, // Cruise - Florida Georgia Line
  { spotifyId: '46HNZY3q5JCGiPkz5modFm', decade: '2010s', genre: 'Country', difficulty: 2 }, // Body Like a Back Road - Sam Hunt
  { spotifyId: '6pAoBPaiHxEimBR1JEczPq', decade: '2010s', genre: 'Country', difficulty: 3 }, // Tennessee Whiskey - Chris Stapleton

  // ===== 2000s COUNTRY =====
  { spotifyId: '4aVuWgvD0X63hcOg0CSjXe', decade: '2000s', genre: 'Country', difficulty: 1 }, // Before He Cheats - Carrie Underwood
  { spotifyId: '6lXKNdOsnaLv9LwulLMCwR', decade: '2000s', genre: 'Country', difficulty: 2 }, // Need You Now - Lady A
  { spotifyId: '2RttW7RAu5nOAfq6MEdzzk', decade: '2000s', genre: 'Country', difficulty: 3 }, // Pontoon - Little Big Town

  // ===== 2020s COUNTRY =====
  { spotifyId: '3DarAbFujv6eYNliUTyqtz', decade: '2020s', genre: 'Country', difficulty: 1 }, // Fancy Like - Walker Hayes
  { spotifyId: '4ZtFanR9U6ndgddUvNcjcG', decade: '2020s', genre: 'Country', difficulty: 2 }, // Starting Over - Chris Stapleton

  // ===== 2010s LATIN =====
  { spotifyId: '6rPO02ozF3bM7NnOV4h6s2', decade: '2010s', genre: 'Latin', difficulty: 1 }, // Despacito - Luis Fonsi
  { spotifyId: '3B54sVLJ402zGMeSUb3Mif', decade: '2010s', genre: 'Latin', difficulty: 2 }, // Mi Gente - J Balvin
  { spotifyId: '6mICuAdrwEjh6Y6lroV2Kg', decade: '2010s', genre: 'Latin', difficulty: 3 }, // Dura - Daddy Yankee

  // ===== 2020s LATIN =====
  { spotifyId: '4LRPiXqCikLlN15c3yImP7', decade: '2020s', genre: 'Latin', difficulty: 1 }, // DAKITI - Bad Bunny, Jhay Cortez
  { spotifyId: '3tiaffMnlSGhfPECt7fROg', decade: '2020s', genre: 'Latin', difficulty: 2 }, // Tití Me Preguntó - Bad Bunny
];

export default seedPool;
