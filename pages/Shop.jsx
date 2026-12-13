import { useEffect, useState } from "react";

import ShopItem from "../components/shop/ShopItems";
import ShopCategory from "../components/shop/ShopCategory";
import PurchaseModal from "../components/shop/PurchaseModal";

import CyberNinja from "../assets/shop/CyberNinja.png";
import neonWarrior from "../assets/shop/NeonWarrior.png";
import electricFrame from "../assets/shop/ElectricFrame.png";
import galaxyFrame from "../assets/shop/GalaxyFrame.png";
import shadowHacker from "../assets/shop/ShadowHacker.png";
import cyberPulse from "../assets/shop/CyberpunkPulse.png";
import cyberDragonFrame from "../assets/shop/CyberDragonFrame.png";
import frostbiteFrame from "../assets/shop/FrostbiteFrame.png";
import musicPulseFrame from "../assets/shop/MusicPulseFrame.png";
import royalEliteFrame from "../assets/shop/RoyalEliteFrame.png";
import sakuraMoonFrame from "../assets/shop/SakuraMoonFrame.png";

const Shop = ({ balance, setBalance, ownedItems, setOwnedItems }) => {
  const [activeCategory, setActiveCategory] =
    useState("All Items");

  const [selectedItem, setSelectedItem] =
    useState(null);

  const [message, setMessage] = useState("");
  const [currentTime, setCurrentTime] = useState(Date.now());

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setCurrentTime(Date.now());
    }, 60_000);

    return () => window.clearInterval(intervalId);
  }, []);

  const isOwned = (item) =>
    ownedItems.some(
      (ownedItem) =>
        ownedItem.id === item.id &&
        (ownedItem.expiresAt === null || ownedItem.expiresAt > currentTime),
    );

  const categories = [
    "All Items",
    "Avatars",
    "Frames",
    "Name Plate",
  ];

  const shopItems = [
    {
      id: 1,
      name: "Cyber Ninja",
      category: "Avatars",
      description: "A futuristic ninja player avatar.",
      price: 100,
      duration: "Permanent",
      image: CyberNinja,
    },
    {
      id: 2,
      name: "Neon Warrior",
      category: "Avatars",
      description: "A glowing neon warrior avatar.",
      price: 150,
      duration: "Permanent",
      image: neonWarrior,
    },
    {
     id: 3,
     name: "Shadow Hacker",
     category: "Avatars",
     description: "A mysterious cyberpunk hacker avatar.",
     price: 130,
     duration: "Permanent",
    image: shadowHacker,
    },
    {
      id: 4,
      name: "Electric Frame",
      category: "Frames",
      description: "An electric-themed profile frame.",
      price: 80,
      duration: "Permanent",
      image: electricFrame,
    },
    {
      id: 5,
      name: "Galaxy Frame",
      category: "Frames",
      description: "A cosmic border for your profile.",
      price: 120,
      duration: "Permanent",
      image: galaxyFrame,
    },
    {
     id: 6,
     name: "Neon Pulse Frame",
     category: "Frames",
     description: "A glowing purple and cyan name frame.",
     price: 140,
     duration: "Permanent",
    image: cyberPulse,
    },
    {
      id: 7,
      name: "Cyber Dragon Frame",
      category: "Name Plate",
      description: "A neon dragon name plate.",
      price: 160,
      duration: "Permanent",
      image: cyberDragonFrame,
    },
    {

      id: 8,
      name: "Frostbite Frame",
      category: "Name Plate",
      description: "A crystal ice name plate.",
      price: 150,
      duration: "Permanent",
      image: frostbiteFrame,
    },
    {
      id: 9,
      name: "Music Pulse Frame",
      category: "Name Plate",
      description: "A neon music name plate.",
      price: 130,
      duration: "Permanent",
      image: musicPulseFrame,
    },
    {
      id: 10,
      name: "Royal Elite Frame",
      category: "Name Plate",
      description: "A royal gold and purple name plate.",
      price: 180,
      duration: "Permanent",
      image: royalEliteFrame,
    },
    {
      id: 11,
      name: "Sakura Moon Frame",
      category: "Name Plate",
      description: "A pink moonlit cherry blossom name plate.",
      price: 170,
      duration: "Permanent",
      image: sakuraMoonFrame,
    },
  ];

  const filteredItems =
    activeCategory === "All Items"
      ? shopItems
      : shopItems.filter(
          (item) => item.category === activeCategory
        );
  const permanentItems = filteredItems.filter((item) => !item.durationDays);

  const handlePurchase = () => {
    if (!selectedItem) return;

    if (isOwned(selectedItem)) {
      setMessage("You already own this item.");
      setSelectedItem(null);
      return;
    }

    if (balance < selectedItem.price) {
      setMessage("Not enough Cyber Coins!");
      return;
    }

    setBalance((previous) => previous - selectedItem.price);

    setOwnedItems((previous) => [
      ...previous.filter((item) => item.id !== selectedItem.id),
      {
        id: selectedItem.id,
        expiresAt: selectedItem.durationDays
          ? Date.now() + selectedItem.durationDays * 24 * 60 * 60 * 1000
          : null,
      },
    ]);

    setMessage(
      `${selectedItem.name} purchased successfully!`
    );

    setSelectedItem(null);
  };

  return (
    <div className="shop-page">

      <div className="shop-header">
        <div>
          <h1>CYBER SHOP</h1>
          <p>Customize your gaming experience.</p>
        </div>

        <div className="shop-balance">
          <span>💰</span>
          <div>
            <small>Your Balance</small>
            <h3>{balance} Coins</h3>
          </div>
        </div>
      </div>

      {message && (
        <div className="shop-message">
          <p>{message}</p>

          <button onClick={() => setMessage("")}>
            ×
          </button>
        </div>
      )}

      <ShopCategory
        categories={categories}
        activeCategory={activeCategory}
        onChange={setActiveCategory}
      />

      {permanentItems.length > 0 && (
        <section className="shop-item-section">
          <div className="shop-section-heading">
            <h2>Permanent Items</h2>
            <span>{permanentItems.length} Items</span>
          </div>
          <div className="shop-items-grid">
            {permanentItems.map((item) => (
              <ShopItem
                key={item.id}
                item={item}
                onSelect={setSelectedItem}
                owned={isOwned(item)}
              />
            ))}
          </div>
        </section>
      )}

      <PurchaseModal
        item={selectedItem}
        balance={balance}
        onConfirm={handlePurchase}
        onCancel={() => setSelectedItem(null)}
      />

    </div>
  );
};

export default Shop;