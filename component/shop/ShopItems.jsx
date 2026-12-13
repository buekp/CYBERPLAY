const ShopItem = ({ item, onSelect, owned }) => {
  return (
    <div className="shop-item">
      <div className="shop-item-image">
        <img src={item.image} alt={item.name} />
     </div>

      <div className="shop-item-info">
        <h3>{item.name}</h3>

        <p>{item.description}</p>

        <span className={`item-type${item.durationDays ? " temporary-item" : ""}`}>
          {item.durationDays
            ? `Temporary Item - ${item.duration}`
            : "Permanent Item"}
        </span>

        <div className="shop-item-bottom">
          <strong>{item.price} Cyber Coins</strong>

          <button
            onClick={() => onSelect(item)}
            disabled={owned}
          >
            {owned ? "OWNED" : "VIEW ITEM"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ShopItem;