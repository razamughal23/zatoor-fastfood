/* Shared menu data — the restaurant's full menu, extracted from the
   owner's earlier customer-site data (menu.json + deals.json) and
   converted to the Zatoor model (integer paisa; sizes as
   {name, pricePaisa}). Used by BOTH the public pages (/ and /menu) and
   the POS seed for fresh installs (lib/store.js). Prices in the source
   were strings like "S 450 / M 850 / L 1400 / XL 1800" (sizes) or
   "Rs. 950" (single) — parsed with the same rules as the owner's
   priceUtils. Deal components were mapped from each deal's description
   text (see gen notes in the task report); bottles named in deal
   descriptions have no menu item and are not components. */

export const MENU_CATEGORIES = [
  {
    "id": "pizzas",
    "title": "Pizzas",
    "image": "/images/pizza.jpg",
    "items": [
      {
        "name": "Cheese Lover",
        "desc": "Mozzarella cheese and Zatoor pizza sauce.",
        "image": "/images/pizza.jpg",
        "pricePaisa": 45000,
        "sizes": [
          {
            "name": "Small",
            "pricePaisa": 45000
          },
          {
            "name": "Medium",
            "pricePaisa": 85000
          },
          {
            "name": "Large",
            "pricePaisa": 140000
          },
          {
            "name": "Extra Large",
            "pricePaisa": 180000
          }
        ]
      },
      {
        "name": "Chicken Tikka",
        "desc": "Chicken tikka, onions, cheese & sauce.",
        "image": "/images/pizza.jpg",
        "pricePaisa": 45000,
        "sizes": [
          {
            "name": "Small",
            "pricePaisa": 45000
          },
          {
            "name": "Medium",
            "pricePaisa": 85000
          },
          {
            "name": "Large",
            "pricePaisa": 140000
          },
          {
            "name": "Extra Large",
            "pricePaisa": 180000
          }
        ]
      },
      {
        "name": "Chicken Fajita",
        "desc": "Chicken fajita, onions, green peppers, cheese & sauce.",
        "image": "/images/pizza.jpg",
        "pricePaisa": 45000,
        "sizes": [
          {
            "name": "Small",
            "pricePaisa": 45000
          },
          {
            "name": "Medium",
            "pricePaisa": 85000
          },
          {
            "name": "Large",
            "pricePaisa": 140000
          },
          {
            "name": "Extra Large",
            "pricePaisa": 180000
          }
        ]
      },
      {
        "name": "Hot & Spicy",
        "desc": "Mexican chicken, onion, green peppers, red chillies, cheese & sauce.",
        "image": "/images/pizza.jpg",
        "pricePaisa": 50000,
        "sizes": [
          {
            "name": "Small",
            "pricePaisa": 50000
          },
          {
            "name": "Medium",
            "pricePaisa": 90000
          },
          {
            "name": "Large",
            "pricePaisa": 150000
          },
          {
            "name": "Extra Large",
            "pricePaisa": 190000
          }
        ]
      },
      {
        "name": "Veggie Lover",
        "desc": "Onions, green pepper, mushrooms, black olives, jalapenos, sweet corn, cheese & pizza sauce.",
        "image": "/images/pizza.jpg",
        "pricePaisa": 50000,
        "sizes": [
          {
            "name": "Small",
            "pricePaisa": 50000
          },
          {
            "name": "Medium",
            "pricePaisa": 90000
          },
          {
            "name": "Large",
            "pricePaisa": 150000
          },
          {
            "name": "Extra Large",
            "pricePaisa": 190000
          }
        ]
      },
      {
        "name": "Mexican Madness",
        "desc": "Mexican chicken, onions, green peppers, jalapenos, cheese & pizza sauce.",
        "image": "/images/pizza.jpg",
        "pricePaisa": 50000,
        "sizes": [
          {
            "name": "Small",
            "pricePaisa": 50000
          },
          {
            "name": "Medium",
            "pricePaisa": 90000
          },
          {
            "name": "Large",
            "pricePaisa": 150000
          },
          {
            "name": "Extra Large",
            "pricePaisa": 190000
          }
        ]
      },
      {
        "name": "Chicken Supreme",
        "desc": "Chicken sausages, tikka, onions, peppers, mushrooms, olives, corn, cheese & pizza sauce.",
        "image": "/images/pizza.jpg",
        "pricePaisa": 50000,
        "sizes": [
          {
            "name": "Small",
            "pricePaisa": 50000
          },
          {
            "name": "Medium",
            "pricePaisa": 90000
          },
          {
            "name": "Large",
            "pricePaisa": 150000
          },
          {
            "name": "Extra Large",
            "pricePaisa": 190000
          }
        ]
      },
      {
        "name": "Malai Boti Pizza",
        "desc": "Malai boti chicken, green peppers, onions, cheese and special sauce.",
        "image": "/images/pizza.jpg",
        "pricePaisa": 110000,
        "sizes": [
          {
            "name": "Medium",
            "pricePaisa": 110000
          },
          {
            "name": "Large",
            "pricePaisa": 170000
          },
          {
            "name": "Extra Large",
            "pricePaisa": 220000
          }
        ]
      },
      {
        "name": "Cheese Stuffed",
        "desc": "Chicken tikka, fajita, green pepper, onions, chillies & sausages.",
        "image": "/images/pizza.jpg",
        "pricePaisa": 110000,
        "sizes": [
          {
            "name": "Medium",
            "pricePaisa": 110000
          },
          {
            "name": "Large",
            "pricePaisa": 170000
          },
          {
            "name": "Extra Large",
            "pricePaisa": 220000
          }
        ]
      },
      {
        "name": "Kebab Stuffed",
        "desc": "Chicken tikka, sausages, onions, tomato topped with mayonnaise.",
        "image": "/images/pizza.jpg",
        "pricePaisa": 110000,
        "sizes": [
          {
            "name": "Medium",
            "pricePaisa": 110000
          },
          {
            "name": "Large",
            "pricePaisa": 170000
          },
          {
            "name": "Extra Large",
            "pricePaisa": 220000
          }
        ]
      },
      {
        "name": "Crown Crust",
        "desc": "Chicken kebab, green pepper, onions, green chillies.",
        "image": "/images/pizza.jpg",
        "pricePaisa": 110000,
        "sizes": [
          {
            "name": "Medium",
            "pricePaisa": 110000
          },
          {
            "name": "Large",
            "pricePaisa": 170000
          },
          {
            "name": "Extra Large",
            "pricePaisa": 220000
          }
        ]
      },
      {
        "name": "Lazania Pizza",
        "desc": "Pizza sauce, double layer cheese, double chicken, capsicum, olive, jalapeno, special sauce.",
        "image": "/images/pizza.jpg",
        "pricePaisa": 120000,
        "sizes": [
          {
            "name": "Medium",
            "pricePaisa": 120000
          },
          {
            "name": "Large",
            "pricePaisa": 180000
          },
          {
            "name": "Extra Large",
            "pricePaisa": 230000
          }
        ]
      }
    ]
  },
  {
    "id": "shawarma",
    "title": "Shawarma",
    "image": "/images/shawarma.jpg",
    "items": [
      {
        "name": "Simple Shawarma",
        "desc": "",
        "image": "/images/shawarma.jpg",
        "pricePaisa": 25000
      },
      {
        "name": "Zinger Shawarma",
        "desc": "",
        "image": "/images/shawarma.jpg",
        "pricePaisa": 33000
      },
      {
        "name": "Pocket Shawarma",
        "desc": "",
        "image": "/images/shawarma.jpg",
        "pricePaisa": 35000
      },
      {
        "name": "Platter Shawarma",
        "desc": "",
        "image": "/images/shawarma.jpg",
        "pricePaisa": 50000,
        "sizes": [
          {
            "name": "Small",
            "pricePaisa": 50000
          },
          {
            "name": "Large",
            "pricePaisa": 60000
          }
        ]
      },
      {
        "name": "Jumbo Shawarma",
        "desc": "",
        "image": "/images/shawarma.jpg",
        "pricePaisa": 40000
      },
      {
        "name": "Chicken Cheese",
        "desc": "",
        "image": "/images/shawarma.jpg",
        "pricePaisa": 30000
      },
      {
        "name": "Jumbo Quesadila",
        "desc": "",
        "image": "/images/shawarma.jpg",
        "pricePaisa": 65000
      },
      {
        "name": "Cheesy Quesadila",
        "desc": "",
        "image": "/images/shawarma.jpg",
        "pricePaisa": 45000
      },
      {
        "name": "Pita Jumbo Special",
        "desc": "",
        "image": "/images/shawarma.jpg",
        "pricePaisa": 45000
      }
    ]
  },
  {
    "id": "wraps",
    "title": "Wraps",
    "image": "/images/wrap.jpg",
    "items": [
      {
        "name": "Classic Cheese Wrap",
        "desc": "Special bread, cheese, chicken, onions, green pepper & sauce.",
        "image": "/images/wrap.jpg",
        "pricePaisa": 50000
      },
      {
        "name": "Mexican Wrap",
        "desc": "Special bread, mustard sauce, hot sauce, green chillies, jalapeno, cheese, chicken, black olives & sauce.",
        "image": "/images/wrap.jpg",
        "pricePaisa": 50000
      },
      {
        "name": "Zatoor Special",
        "desc": "Chicken sausages, tikka, onion, green pepper, mushroom, black olives, cheese, fries & sauce.",
        "image": "/images/wrap.jpg",
        "pricePaisa": 60000
      },
      {
        "name": "Crispy Wrap (Twister)",
        "desc": "",
        "image": "/images/wrap.jpg",
        "pricePaisa": 45000
      },
      {
        "name": "Tortilla Wrap",
        "desc": "",
        "image": "/images/wrap.jpg",
        "pricePaisa": 45000
      },
      {
        "name": "Cheese Tortilla Wrap",
        "desc": "",
        "image": "/images/wrap.jpg",
        "pricePaisa": 50000
      }
    ]
  },
  {
    "id": "burgers",
    "title": "Burgers",
    "image": "/images/burger.jpg",
    "items": [
      {
        "name": "Chicken Patty Burger",
        "desc": "Chicken patty, lettuce and mayo.",
        "image": "/images/burger.jpg",
        "pricePaisa": 35000
      },
      {
        "name": "Zinger Burger",
        "desc": "Crunchy chicken fillet, lettuce and mayo.",
        "image": "/images/burger.jpg",
        "pricePaisa": 40000
      },
      {
        "name": "Tender Crunch Burger",
        "desc": "Crispy tender fillet, lettuce, jalapenos, cheese slice, chipotle sauce.",
        "image": "/images/burger.jpg",
        "pricePaisa": 40000
      },
      {
        "name": "Cheese & Jalapeno",
        "desc": "Double grill chicken patty, cheese, tomato, onion rings, lettuce, jalapeno.",
        "image": "/images/burger.jpg",
        "pricePaisa": 45000
      },
      {
        "name": "Double Zinger Burger",
        "desc": "Double crunchy chicken fillet, cheese slice, lettuce, mustard sauce and mayo.",
        "image": "/images/burger.jpg",
        "pricePaisa": 65000
      },
      {
        "name": "Crazy Beef",
        "desc": "Grill beef patty, cheese slice and jalapeno sauce.",
        "image": "/images/burger.jpg",
        "pricePaisa": 60000
      },
      {
        "name": "Passionate Punch",
        "desc": "Grill beef patty, cheese, tomato, onion rings, lettuce, jalapeno, thousand island sauce.",
        "image": "/images/burger.jpg",
        "pricePaisa": 50000
      },
      {
        "name": "Grill Delight",
        "desc": "Double grilled beef patty, cheese, onion ring, lettuce, jalapeno and BBQ sauce.",
        "image": "/images/burger.jpg",
        "pricePaisa": 65000
      }
    ]
  },
  {
    "id": "sandwiches",
    "title": "Sandwiches",
    "image": null,
    "items": [
      {
        "name": "Classic Sandwich",
        "desc": "",
        "image": null,
        "pricePaisa": 40000
      },
      {
        "name": "Mexican Grilled",
        "desc": "",
        "image": null,
        "pricePaisa": 35000
      },
      {
        "name": "BBQ Chicken",
        "desc": "",
        "image": null,
        "pricePaisa": 40000
      }
    ]
  },
  {
    "id": "sides",
    "title": "Side Orders",
    "image": "/images/fries.jpg",
    "items": [
      {
        "name": "Hot Wings (10 pcs)",
        "desc": "",
        "image": null,
        "pricePaisa": 50000
      },
      {
        "name": "Hot Wings (5 pcs)",
        "desc": "",
        "image": null,
        "pricePaisa": 25000
      },
      {
        "name": "Nuggets (10 pcs)",
        "desc": "",
        "image": null,
        "pricePaisa": 40000
      },
      {
        "name": "Nuggets (5 pcs)",
        "desc": "",
        "image": null,
        "pricePaisa": 25000
      },
      {
        "name": "Fried Thai Piece",
        "desc": "",
        "image": null,
        "pricePaisa": 27000
      },
      {
        "name": "Cheese Slice",
        "desc": "",
        "image": null,
        "pricePaisa": 5000
      }
    ]
  },
  {
    "id": "potato",
    "title": "Potato Break",
    "image": "/images/fries.jpg",
    "items": [
      {
        "name": "Regular Fries",
        "desc": "",
        "image": "/images/fries.jpg",
        "pricePaisa": 20000
      },
      {
        "name": "Large Fries",
        "desc": "",
        "image": "/images/fries.jpg",
        "pricePaisa": 30000
      },
      {
        "name": "Family Fries",
        "desc": "",
        "image": "/images/fries.jpg",
        "pricePaisa": 40000
      },
      {
        "name": "Loaded Fries (Small)",
        "desc": "",
        "image": "/images/fries.jpg",
        "pricePaisa": 40000
      },
      {
        "name": "Loaded Fries (Large)",
        "desc": "",
        "image": "/images/fries.jpg",
        "pricePaisa": 60000
      }
    ]
  },
  {
    "id": "pastas",
    "title": "Pastas",
    "image": null,
    "items": [
      {
        "name": "Creamy Pasta",
        "desc": "Chicken chunks, capsicum, olives, chicken sausages & white sauce.",
        "image": null,
        "pricePaisa": 45000
      },
      {
        "name": "Crunchy Pasta",
        "desc": "Crispy chicken chunks, capsicum, olives, chicken sausages & white sauce.",
        "image": null,
        "pricePaisa": 55000
      }
    ]
  },
  {
    "id": "rolls",
    "title": "Rolls",
    "image": null,
    "items": [
      {
        "name": "Spring Roll",
        "desc": "",
        "image": null,
        "pricePaisa": 40000
      },
      {
        "name": "Malai Roll",
        "desc": "",
        "image": null,
        "pricePaisa": 35000
      },
      {
        "name": "Chicken Paratha Roll",
        "desc": "",
        "image": null,
        "pricePaisa": 30000
      },
      {
        "name": "Twister Paratha Roll",
        "desc": "",
        "image": null,
        "pricePaisa": 40000
      }
    ]
  },
  {
    "id": "dips",
    "title": "Dips",
    "image": null,
    "items": [
      {
        "name": "Chipotle",
        "desc": "",
        "image": null,
        "pricePaisa": 5000
      },
      {
        "name": "Plain Mayo",
        "desc": "",
        "image": null,
        "pricePaisa": 5000
      },
      {
        "name": "Garlic Mayo",
        "desc": "",
        "image": null,
        "pricePaisa": 5000
      },
      {
        "name": "Thousand Island",
        "desc": "",
        "image": null,
        "pricePaisa": 5000
      },
      {
        "name": "BBQ",
        "desc": "",
        "image": null,
        "pricePaisa": 5000
      }
    ]
  }
];

export const MENU_DEALS = [
  {
    "id": "deal-1",
    "name": "Deal 1",
    "pricePaisa": 95000,
    "description": "2 Small Pizzas + 1 Half Ltr Bottle",
    "badge": null,
    "popular": false,
    "components": [
      {
        "itemName": "Cheese Lover",
        "qty": 2
      }
    ]
  },
  {
    "id": "deal-2",
    "name": "Deal 2",
    "pricePaisa": 45000,
    "description": "1 Zinger Burger + Fries + 345ml Bottle",
    "badge": "Best Value",
    "popular": true,
    "components": [
      {
        "itemName": "Zinger Burger",
        "qty": 1
      },
      {
        "itemName": "Regular Fries",
        "qty": 1
      }
    ]
  },
  {
    "id": "deal-3",
    "name": "Deal 3",
    "pricePaisa": 239900,
    "description": "1 Large Pizza + 2 Zinger Burgers + 1 Regular Fries + 1.5 Ltr Bottle",
    "badge": "Family Feast",
    "popular": false,
    "components": [
      {
        "itemName": "Cheese Lover",
        "qty": 1
      },
      {
        "itemName": "Zinger Burger",
        "qty": 2
      },
      {
        "itemName": "Regular Fries",
        "qty": 1
      }
    ]
  },
  {
    "id": "deal-4",
    "name": "Deal 4",
    "pricePaisa": 145000,
    "description": "2 Mexican Wraps + 1 Tortilla Wrap + 1.5 Ltr Bottle",
    "badge": null,
    "popular": false,
    "components": [
      {
        "itemName": "Mexican Wrap",
        "qty": 2
      },
      {
        "itemName": "Tortilla Wrap",
        "qty": 1
      }
    ]
  },
  {
    "id": "deal-5",
    "name": "Deal 5",
    "pricePaisa": 270000,
    "description": "1 XL Pizza + 1 BBQ Sandwich + 1 Small Loaded Fries + 5 Wings + 1.5 Ltr Bottle",
    "badge": "Ultimate",
    "popular": false,
    "components": [
      {
        "itemName": "Cheese Lover",
        "qty": 1
      },
      {
        "itemName": "BBQ Chicken",
        "qty": 1
      },
      {
        "itemName": "Loaded Fries (Small)",
        "qty": 1
      },
      {
        "itemName": "Hot Wings (5 pcs)",
        "qty": 1
      }
    ]
  }
];

export const EXTRA_TOPPINGS = [
  {
    "name": "Cheese",
    "prices": {
      "Small": 50,
      "Medium": 100,
      "Large": 150,
      "Extra Large": 200
    }
  },
  {
    "name": "Chicken",
    "prices": {
      "Small": 50,
      "Medium": 100,
      "Large": 150,
      "Extra Large": 200
    }
  },
  {
    "name": "Veggies",
    "prices": {
      "Small": 30,
      "Medium": 30,
      "Large": 50,
      "Extra Large": 60
    }
  },
  {
    "name": "Dressing Sauce",
    "prices": {
      "Small": 30,
      "Medium": 40,
      "Large": 50,
      "Extra Large": 60
    }
  }
];
