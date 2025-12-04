// vidsnap/src/types/types.ts

export enum Intention {
  Serious = 'Relation sérieuse',
  Friendship = 'Amitié',
  Casual = 'Plan cul',
  Spontaneous = 'Rencontre spontanée',
  Chat = 'Discussion',
  Escort = 'Escorte',
}

export enum Gender {
  Woman = 'Femme',
  Man = 'Homme',
  Trans = 'Trans',
  Other = 'Autre',
}

export enum Orientation {
  Straight = 'Hétérosexuel(le)',
  Gay = 'Homosexuel(le)',
  Bisexual = 'Bisexuel(le)',
  Pansexual = 'Pansexuel(le)',
  Asexual = 'Asexuel(le)',
}

export enum Country {
  // Europe
  Germany = 'Allemagne',
  Belgium = 'Belgique',
  Spain = 'Espagne',
  France = 'France',
  Italy = 'Italie',
  Luxembourg = 'Luxembourg',
  Netherlands = 'Pays-Bas',
  Portugal = 'Portugal',
  UK = 'Royaume-Uni',
  Switzerland = 'Suisse',
  // America
  Canada = 'Canada',
  USA = 'États-Unis',
}

export const citiesByCountry: Record<Country, string[]> = { 
  [Country.Germany]: ['Berlin', 'Hambourg', 'Munich', 'Cologne', 'Francfort', 'Stuttgart', 'Düsseldorf', 'Dortmund', 'Essen', 'Leipzig', 'Brême', 'Dresde', 'Hanovre', 'Nuremberg', 'Duisbourg', 'Bochum', 'Wuppertal', 'Bielefeld', 'Bonn', 'Münster', 'Karlsruhe', 'Mannheim', 'Augsbourg', 'Wiesbaden', 'Gelsenkirchen', 'Mönchengladbach', 'Brunswick', 'Chemnitz', 'Kiel', 'Aix-la-Chapelle', 'Halle', 'Magdebourg', 'Fribourg', 'Krefeld', 'Lübeck', 'Oberhausen', 'Erfurt', 'Mayence', 'Rostock', 'Kassel', 'Hagen', 'Hamm', 'Sarrebruck', 'Mülheim', 'Potsdam', 'Ludwigshafen', 'Oldenbourg', 'Leverkusen', 'Osnabrück', 'Solingen', 'Heidelberg', 'Herne', 'Neuss', 'Darmstadt', 'Paderborn', 'Ratisbonne', 'Ingolstadt', 'Wurtzbourg', 'Fürth', 'Wolfsbourg', 'Ulm', 'Heilbronn', 'Pforzheim', 'Göttingen', 'Bottrop', 'Trèves', 'Recklinghausen', 'Reutlingen', 'Bremerhaven', 'Coblence', 'Iéna', 'Remscheid', 'Bergisch Gladbach', 'Erlangen'],
  [Country.Belgium]: ['Bruxelles', 'Anvers', 'Gand', 'Charleroi', 'Liège', 'Bruges', 'Namur', 'Louvain', 'Mons', 'Alost', 'Malines', 'La Louvière', 'Courtrai', 'Hasselt', 'Saint-Nicolas', 'Ostende', 'Tournai', 'Genk', 'Seraing', 'Roulers', 'Mouscron', 'Verviers', 'Forest', 'Woluwe-Saint-Lambert', 'Jette', 'Ixelles', 'Uccle'],
  [Country.Spain]: ['Madrid', 'Barcelone', 'Valence', 'Séville', 'Saragosse', 'Málaga', 'Murcie', 'Palma', 'Las Palmas de Gran Canaria', 'Bilbao', 'Alicante', 'Cordoue', 'Valladolid', 'Vigo', 'Gijón', 'L\'Hospitalet de Llobregat', 'Vitoria-Gasteiz', 'La Corogne', 'Elche', 'Grenade', 'Terrassa', 'Badalone', 'Oviedo', 'Carthagène', 'Sabadell', 'Jerez de la Frontera', 'Móstoles', 'Santa Cruz de Tenerife', 'Pampelune', 'Almería', 'Alcalá de Harenas', 'Fuenlabrada', 'Leganés', 'Saint-Sébastien', 'Getafe', 'Burgos', 'Albacete', 'Santander', 'Castellón de la Plana', 'Badajoz', 'Salamanque', 'Huelva', 'Logroño', 'Marbella', 'León', 'Tarragone'],
  [Country.France]: ['Paris', 'Marseille', 'Lyon', 'Toulouse', 'Nice', 'Nantes', 'Strasbourg', 'Montpellier', 'Bordeaux', 'Lille', 'Rennes', 'Reims', 'Le Havre', 'Saint-Étienne', 'Toulon', 'Angers', 'Grenoble', 'Dijon', 'Nîmes', 'Aix-en-Provence', 'Brest', 'Le Mans', 'Amiens', 'Tours', 'Limoges', 'Clermont-Ferrand', 'Villeurbanne', 'Besançon', 'Orléans', 'Metz', 'Rouen', 'Mulhouse', 'Perpignan', 'Caen', 'Nancy', 'Argenteuil', 'Saint-Denis', 'Roubaix', 'Tourcoing', 'Montreuil', 'Avignon', 'Asnières-sur-Seine', 'Nanterre', 'Poitiers', 'Créteil', 'Versailles', 'Pau', 'Courbevoie', 'Vitry-sur-Seine', 'Colombes', 'Aulnay-sous-Bois', 'Champigny-sur-Marne', 'Rueil-Malmaison', 'La Rochelle', 'Antibes', 'Saint-Maur-des-Fossés', 'Calais', 'Cannes', 'Mérignac', 'Drancy', 'Boulogne-Billancourt', 'Aubervilliers'],
  [Country.Italy]: ['Rome', 'Milan', 'Naples', 'Turin', 'Palerme', 'Gênes', 'Bologne', 'Florence', 'Bari', 'Catane', 'Venise', 'Vérone', 'Messine', 'Padoue', 'Trieste', 'Tarente', 'Brescia', 'Parme', 'Prato', 'Modène', 'Reggio de Calabre', 'Reggio d\'Émilie', 'Pérouse', 'Ravenne', 'Livourne', 'Cagliari', 'Foggia', 'Rimini', 'Salerne', 'Ferrare', 'Sassari', 'Latina', 'Monza', 'Syracuse', 'Pescara', 'Bergame', 'Forlì', 'Trente', 'Vicence', 'Terni', 'Bolzano', 'Novare', 'Plaisance', 'Ancône', 'Andria', 'Udine', 'Grosseto', 'Pise'],
  [Country.Luxembourg]: ['Luxembourg', 'Esch-sur-Alzette', 'Differdange', 'Dudelange', 'Pétange', 'Sanem', 'Hesperange', 'Bettembourg', 'Mamer', 'Strassen', 'Bertrange', 'Schifflange'],
  [Country.Netherlands]: ['Amsterdam', 'Rotterdam', 'La Haye', 'Utrecht', 'Eindhoven', 'Tilbourg', 'Groningue', 'Almere', 'Breda', 'Nimègue', 'Enschede', 'Apeldoorn', 'Haarlem', 'Arnhem', 'Zaanstad', 'Amersfoort', 'Haarlemmermeer', 'Bois-le-Duc', 'Zoetermeer', 'Zwolle', 'Maastricht', 'Leyde', 'Dordrecht', 'Ede', 'Leeuwarden', 'Emmen', 'Westland', 'Venlo', 'Delft', 'Deventer', 'Alkmaar', 'Helmond', 'Oss', 'Hengelo', 'Amstelveen'],
  [Country.Portugal]: ['Lisbonne', 'Porto', 'Vila Nova de Gaia', 'Amadora', 'Braga', 'Setúbal', 'Coimbra', 'Queluz', 'Funchal', 'Agualva-Cacém', 'Algueirão-Mem Martins', 'Loures', 'Guimarães', 'Évora', 'Leiria', 'Aveiro', 'Faro', 'Viseu', 'Sintra'],
  [Country.UK]: ['Londres', 'Birmingham', 'Glasgow', 'Liverpool', 'Bristol', 'Manchester', 'Sheffield', 'Leeds', 'Édimbourg', 'Leicester', 'Coventry', 'Bradford', 'Cardiff', 'Belfast', 'Nottingham', 'Kingston upon Hull', 'Newcastle upon Tyne', 'Stoke-on-Trent', 'Southampton', 'Derby', 'Portsmouth', 'Brighton', 'Plymouth', 'Northampton', 'Reading', 'Wolverhampton', 'Sunderland', 'Luton', 'Swindon', 'Milton Keynes', 'Bolton', 'Aberdeen', 'Bournemouth', 'Norwich', 'Peterborough', 'Southend-on-Sea', 'Swansea', 'Cambridge', 'Oxford', 'Dundee', 'York', 'Ipswich', 'Watford'],
  [Country.Switzerland]: ['Zurich', 'Genève', 'Bâle', 'Lausanne', 'Berne', 'Winterthour', 'Lucerne', 'Saint-Gall', 'Lugano', 'Bienne', 'Thoune', 'Coire', 'Fribourg', 'Schaffhouse', 'Neuchâtel', 'Sion', 'Yverdon-les-Bains', 'Zoug', 'Montreux', 'Wetzikon', 'La Chaux-de-Fonds'],
  [Country.Canada]: ['Toronto', 'Montréal', 'Vancouver', 'Calgary', 'Edmonton', 'Ottawa', 'Mississauga', 'Winnipeg', 'Hamilton', 'Québec', 'Brampton', 'Surrey', 'Halifax', 'London', 'Markham', 'Vaughan', 'Gatineau', 'Longueuil', 'Burnaby', 'Saskatoon', 'Kitchener', 'Windsor', 'Regina', 'Richmond', 'Richmond Hill', 'Oakville', 'Burlington', 'Grand Sudbury', 'Sherbrooke', 'Oshawa', 'St. Catharines', 'Lévis', 'Barrie', 'Trois-Rivières', 'Guelph', 'Cambridge', 'Whitby', 'Kelowna', 'Kingston', 'Ajax', 'Saanich'],
  [Country.USA]: ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphie', 'San Antonio', 'San Diego', 'Dallas', 'San José', 'Austin', 'Jacksonville', 'Fort Worth', 'Columbus', 'Charlotte', 'San Francisco', 'Indianapolis', 'Seattle', 'Denver', 'Washington', 'Boston', 'El Paso', 'Nashville', 'Detroit', 'Oklahoma City', 'Portland', 'Las Vegas', 'Memphis', 'Louisville', 'Baltimore', 'Milwaukee', 'Albuquerque', 'Tucson', 'Fresno', 'Sacramento', 'Kansas City', 'Long Beach', 'Mesa', 'Atlanta', 'Colorado Springs', 'Virginia Beach', 'Raleigh', 'Omaha', 'Miami', 'Oakland', 'Minneapolis', 'Tulsa', 'Wichita', 'New Orleans', 'Arlington', 'Cleveland', 'Tampa', 'Bakersfield', 'Aurora', 'Honolulu', 'Anaheim', 'Santa Ana', 'Riverside', 'Corpus Christi', 'Lexington', 'St. Louis', 'Stockton', 'Pittsburgh', 'Saint Paul', 'Cincinnati', 'Anchorage', 'Greensboro', 'Plano', 'Newark', 'Lincoln', 'Orlando', 'Irvine', 'Toledo', 'Jersey City', 'Fort Wayne', 'Buffalo'],
};



export interface Profile {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  photoUrl?: string | null;
  age?: number | null;
  gender?: string | null;
  orientation?: string | null;
  bio?: string | null;
  country?: string | null;
  city?: string | null;
  phoneNumber?: string | null;
  hasCompletedOnboarding?: boolean;
  isVerified?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

// Créer une interface séparée pour le formulaire
export interface ProfileFormData {
  phoneNumber: string;
  age?: number;
  gender?: Gender;
  orientation?: Orientation;
  bio: string;
  country?: Country;
  city: string;
  photoUrl?: string;
}
export interface Ad {
  id: number;
  profile: Profile;
  title: string;
  content: string;
  intentions: Intention[];
  createdAt: string;
  imageUrls?: string[];
}