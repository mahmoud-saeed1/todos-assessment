import { QueryClient } from "@tanstack/react-query";

/*~~~~~~~~$ Query Client Factory $~~~~~~~~*/
export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: 1,
        refetchOnWindowFocus: false,
      },
    },
  });
}
