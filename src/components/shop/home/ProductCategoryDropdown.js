import React, { Fragment, useContext, useState, useEffect } from "react";
import { useHistory } from "react-router-dom";
import { HomeContext } from "./index";
import { getAllCategory } from "../../admin/categories/FetchApi";
// Changed: Imported searchProduct for the new search functionality
import { getAllProduct, searchProduct } from "../../admin/products/FetchApi";
import "./style.css";

const apiURL = process.env.REACT_APP_API_URL;

const CategoryList = () => {
  const history = useHistory();
  const { data } = useContext(HomeContext);
  const [categories, setCategories] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      let responseData = await getAllCategory();
      if (responseData && responseData.Categories) {
        setCategories(responseData.Categories);
      }
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className={`${data.categoryListDropdown ? "" : "hidden"} my-4`}>
      <hr />
      <div className="py-1 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {categories && categories.length > 0 ? (
          categories.map((item, index) => {
            return (
              <Fragment key={index}>
                <div
                  onClick={(e) =>
                    history.push(`/products/category/${item._id}`)
                  }
                  className="col-span-1 m-2 flex flex-col items-center justify-center space-y-2 cursor-pointer"
                >
                  <img
                    src={`${apiURL}/uploads/categories/${item.cImage}`}
                    alt="pic"
                  />
                  <div className="font-medium">{item.cName}</div>
                </div>
              </Fragment>
            );
          })
        ) : (
          <div className="text-xl text-center my-4">No Category</div>
        )}
      </div>
    </div>
  );
};

// Changed: Created new component to combine Filter and Search logic
const CombinedFilterSearch = () => {
  const { data, dispatch } = useContext(HomeContext);
  const [searchState, setSearchState] = useState({
    title: "",
    description: "",
    minPrice: "",
    maxPrice: "",
  });

  const handleSearchChange = (e) => {
    setSearchState({
      ...searchState,
      [e.target.name]: e.target.value,
    });
  };

  const handleSearchFilter = async () => {
    dispatch({ type: "loading", payload: true });
    // Changed: Construct query params string from state
    const params = new URLSearchParams(searchState).toString();
    try {
      // Changed: Call the new backend search API with the params
      let responseData = await searchProduct(params);
      if (responseData && responseData.Products) {
        dispatch({ type: "setProducts", payload: responseData.Products });
      }
      dispatch({ type: "loading", payload: false });
    } catch (error) {
      console.log(error);
      dispatch({ type: "loading", payload: false });
    }
  };

  const closeSearchBar = () => {
    dispatch({ type: "searchDropdown", payload: !data.searchDropdown });
    // Optional: clear state on close
    setSearchState({ title: "", description: "", minPrice: "", maxPrice: "" });
  };

  return (
    <div className={`${data.searchDropdown ? "" : "hidden"} my-4 p-4 border rounded shadow-md`}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Changed: Added Title input */}
        <div className="flex flex-col">
          <label className="text-sm font-medium text-gray-700">Title</label>
          <input
            name="title"
            value={searchState.title}
            onChange={handleSearchChange}
            className="mt-1 p-2 border border-gray-300 rounded focus:outline-none focus:ring-yellow-500 focus:border-yellow-500"
            type="text"
            placeholder="Search by Title"
          />
        </div>
        {/* Changed: Added Description input */}
        <div className="flex flex-col">
          <label className="text-sm font-medium text-gray-700">Description</label>
          <input
            name="description"
            value={searchState.description}
            onChange={handleSearchChange}
            className="mt-1 p-2 border border-gray-300 rounded focus:outline-none focus:ring-yellow-500 focus:border-yellow-500"
            type="text"
            placeholder="Search by Description"
          />
        </div>
        {/* Changed: Added Min Price input */}
        <div className="flex flex-col">
          <label className="text-sm font-medium text-gray-700">Min Price</label>
          <input
            name="minPrice"
            value={searchState.minPrice}
            onChange={handleSearchChange}
            className="mt-1 p-2 border border-gray-300 rounded focus:outline-none focus:ring-yellow-500 focus:border-yellow-500"
            type="number"
            placeholder="0"
          />
        </div>
        {/* Changed: Added Max Price input */}
        <div className="flex flex-col">
          <label className="text-sm font-medium text-gray-700">Max Price</label>
          <input
            name="maxPrice"
            value={searchState.maxPrice}
            onChange={handleSearchChange}
            className="mt-1 p-2 border border-gray-300 rounded focus:outline-none focus:ring-yellow-500 focus:border-yellow-500"
            type="number"
            placeholder="1000"
          />
        </div>
      </div>
      
      <div className="mt-4 flex justify-end space-x-2">
        {/* Changed: Single unified button for filtering and searching */}
        <button 
          onClick={handleSearchFilter} 
          className="bg-yellow-600 text-white px-4 py-2 rounded hover:bg-yellow-700 font-medium"
        >
          Search & Filter
        </button>
        <button 
          onClick={closeSearchBar} 
          className="bg-gray-200 text-gray-700 px-4 py-2 rounded hover:bg-gray-300 font-medium"
        >
          Close
        </button>
      </div>
    </div>
  );
};

const ProductCategoryDropdown = (props) => {
  return (
    <Fragment>
      <CategoryList />
      {/* Changed: Replaced old FilterList and Search with new component */}
      <CombinedFilterSearch />
    </Fragment>
  );
};

export default ProductCategoryDropdown;