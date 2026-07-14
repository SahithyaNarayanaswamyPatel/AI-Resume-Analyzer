// import React, { useState } from "react";
// import { useParams } from "react-router-dom";
// import { generatePortfolio } from "../../services/user-services/generatePortfolio.services";

// const PortfolioPage = () => {
//   const { resumeName } = useParams();
//   const [htmlContent, setHtmlContent] = useState("");
//   const [error, setError] = useState("");
//   const [isCalled, setIsCalled] = useState(false); // ✅ prevents repeat calls

//   const fetchPortfolio = async () => {
//     if (isCalled || !resumeName) return; // ✅ guard clause to prevent re-call

//     try {
//       setIsCalled(true);
//       const rawHTML = await generatePortfolio(resumeName);
//       setHtmlContent(rawHTML);
//     } catch (err) {
//       console.error("Error fetching portfolio:", err);
//       setError("Failed to load portfolio.");
//     }
//   };

//   if (error) return <div className="text-red-500">{error}</div>;

//   return (
//     <div className="w-full h-full p-2 m-0 flex flex-col justify-start items-center">
//       <div className="flex flex-row justify-start items-center p-5 my-3">
//         <button
//           onClick={fetchPortfolio}
//           disabled={isCalled}
//           className="bg-blue-500 text-white px-4 py-2 rounded disabled:opacity-50"
//         >
//           {isCalled ? "Portfolio Generated" : "Generate Portfolio"}
//         </button>
//       </div>
//       {htmlContent && (
//         <div
//           className="portfolio-wrapper w-full"
//           dangerouslySetInnerHTML={{ __html: htmlContent }}
//         />
//       )}
//     </div>
//   );
// };

// export default PortfolioPage;

import React, { useEffect, useState } from "react";
import { useParams, useLocation } from "react-router-dom";
import { generatePortfolio } from "../../services/user-services/generatePortfolio.services";

const PortfolioPage = () => {
  const { resumeName } = useParams();
  const location = useLocation();
  const [htmlContent, setHtmlContent] = useState(location.state?.htmlContent || "");
  const [error, setError] = useState("");
  const [isCalled, setIsCalled] = useState(!!location.state?.htmlContent);

  const fetchPortfolio = async () => {
    if (isCalled || !resumeName) return;

    try {
      setIsCalled(true);
      const rawHTML = await generatePortfolio(resumeName);
      setHtmlContent(rawHTML);
    } catch (err) {
      console.error("Error fetching portfolio:", err);
      setError("Failed to load portfolio.");
    }
  };

  useEffect(() => {
    if (!isCalled && resumeName) {
      fetchPortfolio();
    }
  }, []);

  if (error) return <div className="text-red-500">{error}</div>;

  return (
    <div className="w-full h-full p-2 m-0 flex flex-col justify-start items-center">
      {!htmlContent && (
        <div className="flex flex-row justify-start items-center p-5 my-3">
          <button
            onClick={fetchPortfolio}
            disabled={isCalled}
            className="bg-blue-500 text-white px-4 py-2 rounded disabled:opacity-50"
          >
            {isCalled ? "Portfolio Generated" : "Generate Portfolio"}
          </button>
        </div>
      )}
      {htmlContent && (
        <div
          className="portfolio-wrapper w-full"
          dangerouslySetInnerHTML={{ __html: htmlContent }}
        />
      )}
    </div>
  );
};

export default PortfolioPage;
