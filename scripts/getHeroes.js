import fs from "fs";

async function getHeroes() {
    const response = await fetch(
        "https://api.opendota.com/api/constants/heroes"
    );

    const data = await response.json();

    const heroes = {};

    Object.values(data).forEach((hero) => {
        heroes[hero.id] = {
            "name": hero.localized_name,
            "img": hero.img 
        };
    });

    fs.writeFileSync(
        "heroes.json",
        JSON.stringify(heroes, null, 2)
    );
}

getHeroes();