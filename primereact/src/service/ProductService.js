export class ProductService {
    getProducts() {
        return Promise.resolve([
            {
                id: '1',
                name: 'Laptop',
                description: 'High performance laptop',
                category: 'Electronics',
                price: 1200,
                quantity: 10,
                rating: 5,
                inventoryStatus: 'INSTOCK',
                image: 'product-placeholder.svg'
            },
            {
                id: '2',
                name: 'Shoes',
                description: 'Running shoes',
                category: 'Clothing',
                price: 90,
                quantity: 25,
                rating: 4,
                inventoryStatus: 'LOWSTOCK',
                image: 'product-placeholder.svg'
            }
        ]);
    }
}
