export interface Medicine {
  id: string;
  name: string;
  price: string;
  isDiscontinued: boolean;
  manufacturerName: string;
  type: string;
  packSizeLabel: string;
  shortComposition1: string;
  shortComposition2: string;
}

export const medicines: Medicine[] =[
    {
        "id": "1",
        "name": "Augmentin 625 Duo Tablet",
        "price": "223.42",
        "manufacturerName": "Glaxo SmithKline Pharmaceuticals Ltd",
        "type": "allopathy",
        "packSizeLabel": "strip of 10 tablets",
        "shortComposition1": "Amoxycillin  (500mg) ",
        "shortComposition2": "  Clavulanic Acid (125mg)",
        "isDiscontinued": false
    },
    {
        "id": "2",
        "name": "Azithral 500 Tablet",
        "price": "132.36",
        "manufacturerName": "Alembic Pharmaceuticals Ltd",
        "type": "allopathy",
        "packSizeLabel": "strip of 5 tablets",
        "shortComposition1": "Azithromycin (500mg)",
        "shortComposition2": "",
        "isDiscontinued": false
    },
    {
        "id": "3",
        "name": "Ascoril LS Syrup",
        "price": "118",
        "manufacturerName": "Glenmark Pharmaceuticals Ltd",
        "type": "allopathy",
        "packSizeLabel": "bottle of 100 ml Syrup",
        "shortComposition1": "Ambroxol (30mg/5ml) ",
        "shortComposition2": " Levosalbutamol (1mg/5ml) ",
        "isDiscontinued": false
    },
    {
        "id": "4",
        "name": "Allegra 120mg Tablet",
        "price": "218.81",
        "manufacturerName": "Sanofi India  Ltd",
        "type": "allopathy",
        "packSizeLabel": "strip of 10 tablets",
        "shortComposition1": "Fexofenadine (120mg)",
        "shortComposition2": "",
        "isDiscontinued": false
    },
    {
        "id": "5",
        "name": "Avil 25 Tablet",
        "price": "10.96",
        "manufacturerName": "Sanofi India  Ltd",
        "type": "allopathy",
        "packSizeLabel": "strip of 15 tablets",
        "shortComposition1": "Pheniramine (25mg)",
        "shortComposition2": "",
        "isDiscontinued": false
    },
    {
        "id": "6",
        "name": "Allegra-M Tablet",
        "price": "241.48",
        "manufacturerName": "Sanofi India  Ltd",
        "type": "allopathy",
        "packSizeLabel": "strip of 10 tablets",
        "shortComposition1": "Montelukast (10mg) ",
        "shortComposition2": " Fexofenadine (120mg)",
        "isDiscontinued": false
    },
    {
        "id": "7",
        "name": "Amoxyclav 625 Tablet",
        "price": "223.27",
        "manufacturerName": "Abbott",
        "type": "allopathy",
        "packSizeLabel": "strip of 10 tablets",
        "shortComposition1": "Amoxycillin  (500mg) ",
        "shortComposition2": "  Clavulanic Acid (125mg)",
        "isDiscontinued": false
    },
    {
        "id": "8",
        "name": "Azee 500 Tablet",
        "price": "132.38",
        "manufacturerName": "Cipla Ltd",
        "type": "allopathy",
        "packSizeLabel": "strip of 5 tablets",
        "shortComposition1": "Azithromycin (500mg)",
        "shortComposition2": "",
        "isDiscontinued": false
    },
    {
        "id": "9",
        "name": "Atarax 25mg Tablet",
        "price": "85.5",
        "manufacturerName": "Dr Reddy's Laboratories Ltd",
        "type": "allopathy",
        "packSizeLabel": "strip of 15 tablets",
        "shortComposition1": "Hydroxyzine (25mg)",
        "shortComposition2": "",
        "isDiscontinued": false
    },
    {
        "id": "10",
        "name": "Ascoril D Plus Syrup Sugar Free",
        "price": "129",
        "manufacturerName": "Glenmark Pharmaceuticals Ltd",
        "type": "allopathy",
        "packSizeLabel": "bottle of 100 ml Syrup",
        "shortComposition1": "Phenylephrine (5mg) ",
        "shortComposition2": " Chlorpheniramine Maleate (2mg) ",
        "isDiscontinued": false
    },
    {
        "id": "11",
        "name": "Aciloc 150 Tablet",
        "price": "40.94",
        "manufacturerName": "Cadila Pharmaceuticals Ltd",
        "type": "allopathy",
        "packSizeLabel": "strip of 30 tablets",
        "shortComposition1": "Ranitidine (150mg)",
        "shortComposition2": "",
        "isDiscontinued": false
    },
    {
        "id": "12",
        "name": "Alex Syrup",
        "price": "129",
        "manufacturerName": "Glenmark Pharmaceuticals Ltd",
        "type": "allopathy",
        "packSizeLabel": "bottle of 100 ml Syrup",
        "shortComposition1": "Phenylephrine (5mg/5ml) ",
        "shortComposition2": " Chlorpheniramine Maleate (2mg/5ml) ",
        "isDiscontinued": false
    },
    {
        "id": "13",
        "name": "Anovate Cream",
        "price": "134.2",
        "manufacturerName": "USV Ltd",
        "type": "allopathy",
        "packSizeLabel": "tube of 20 gm Cream",
        "shortComposition1": "Phenylephrine (0.10% w/w) ",
        "shortComposition2": " Beclometasone (0.025% w/w) ",
        "isDiscontinued": false
    },
    {
        "id": "14",
        "name": "Augmentin Duo Oral Suspension",
        "price": "67.2",
        "manufacturerName": "Glaxo SmithKline Pharmaceuticals Ltd",
        "type": "allopathy",
        "packSizeLabel": "bottle of 30 ml Oral Suspension",
        "shortComposition1": "Amoxycillin  (200mg) ",
        "shortComposition2": "  Clavulanic Acid (28.5mg)",
        "isDiscontinued": false
    },
    {
        "id": "15",
        "name": "Ambrodil-S Syrup",
        "price": "30.2",
        "manufacturerName": "Aristo Pharmaceuticals Pvt Ltd",
        "type": "allopathy",
        "packSizeLabel": "bottle of 100 ml Syrup",
        "shortComposition1": "Ambroxol (15mg/5ml) ",
        "shortComposition2": " Salbutamol (1mg/5ml)",
        "isDiscontinued": false
    },
    {
        "id": "16",
        "name": "Arkamin Tablet",
        "price": "72.65",
        "manufacturerName": "Torrent Pharmaceuticals Ltd",
        "type": "allopathy",
        "packSizeLabel": "strip of 30 tablets",
        "shortComposition1": "Clonidine (100mcg)",
        "shortComposition2": "",
        "isDiscontinued": false
    },
    {
        "id": "17",
        "name": "Avomine Tablet",
        "price": "55.98",
        "manufacturerName": "Abbott",
        "type": "allopathy",
        "packSizeLabel": "strip of 10 tablets",
        "shortComposition1": "Promethazine (25mg)",
        "shortComposition2": "",
        "isDiscontinued": false
    },
    {
        "id": "18",
        "name": "Asthakind-DX Syrup Sugar Free",
        "price": "70.4",
        "manufacturerName": "Mankind Pharma Ltd",
        "type": "allopathy",
        "packSizeLabel": "bottle of 60 ml Syrup",
        "shortComposition1": "Phenylephrine (5mg/5ml) ",
        "shortComposition2": " Chlorpheniramine Maleate (2mg/5ml) ",
        "isDiscontinued": false
    },
    {
        "id": "19",
        "name": "Allegra 180mg Tablet",
        "price": "251.2",
        "manufacturerName": "Sanofi India  Ltd",
        "type": "allopathy",
        "packSizeLabel": "strip of 10 tablets",
        "shortComposition1": "Fexofenadine (180mg)",
        "shortComposition2": "",
        "isDiscontinued": false
    },
    {
        "id": "20",
        "name": "Albendazole 400mg Tablet",
        "price": "9.58",
        "manufacturerName": "Cadila Pharmaceuticals Ltd",
        "type": "allopathy",
        "packSizeLabel": "strip of 1 Tablet",
        "shortComposition1": "Albendazole (400mg)",
        "shortComposition2": "",
        "isDiscontinued": false
    },
    
];