import chefsSpecial from "../data/chefsSpecial.json";
import { useCart } from "../context/cartContext";

function ChefsSpecial() {
  const { addItem } = useCart();
  return (
    <section className="bg-[rgba(243,244,246,1)] flex items-center flex-col justify-center md:pb-40 ">
      <div className="gap-10 flex flex-col items-center mt-40 ">
        <h2 className="font-bold text-3xl">Chef's Special</h2>
        <div className="md:grid md:grid-cols-3 md:gap-20 md:mt-6 flex flex-col gap-12">
          {chefsSpecial.map((special, index) => (
            <div
              className={`bg-white md:w-100 w-95 flex flex-col md:pb-10 pb-5 gap-3 font-serif ${index >= 3 ? "hidden md:flex" : ""}`}
              key={special.id}
            >
              <img src={special.image} alt={special.title} />
              <div className=" px-4 py-2 flex flex-col">
                <div className="flex flex-col gap-2">
                  <p className="text-[22px] font-semibold">{special.title}</p>
                  <p className="text-[16px] w-[90%]">{special.description}</p>
                </div>
                <div className="flex justify-between items-center">
                  <p className="text-[rgba(255,122,24,1)]">{special.price}</p>
                  <button
                    type="button"
                    onClick={() =>
                      addItem({ ...special, name: special.title })
                    }
                    className="bg-[rgba(255,122,24,1)] py-2 px-4 rounded-md text-white font-medium cursor-pointer"
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          ))}
          <button className="md:hidden text-[rgba(30,136,229,1)] -mt-7.5 text-2xl pb-30">
            View All Categories
          </button>
        </div>
      </div>
    </section>
  );
}
export default ChefsSpecial;
