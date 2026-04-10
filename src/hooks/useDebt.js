import { useEffect, useState } from "react";
import { getDebts } from "../services/debtService";

const useDebts = () => {
  const [debts, setDebts] = useState([]);

  const loadDebts = () => {
    getDebts(setDebts);
  };

  useEffect(() => {
    loadDebts();
  }, []);

  return { debts, loadDebts };
};

export default useDebts