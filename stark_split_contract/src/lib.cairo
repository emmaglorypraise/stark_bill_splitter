#[starknet::interface]
pub trait IBillSplitter<TContractState> {

    fn add_participant(ref self: TContractState, name: felt252);

    fn split_bill(ref self: TContractState, total: u128);
    
    fn get_allocation(self: @TContractState) -> Array<(felt252, u128)> ;
}

#[starknet::contract]
mod BillSplitter {
use starknet::get_block_timestamp;
use starknet::storage::StorageMapWriteAccess;
use starknet::storage::{Map,StoragePathEntry, StoragePointerReadAccess, StoragePointerWriteAccess, StorageMapReadAccess};

    #[storage]
    struct Storage {
        participants: Map<u32, felt252>,
        shares: Map<u32, u128>,
        total_amount: u128,
        participant_count: u32
    }

    #[abi(embed_v0)]
    impl BillSplitterImpl of super::IBillSplitter<ContractState> {

        fn add_participant(ref self: ContractState, name: felt252) {
            assert(self.participant_count.read() < 5, 'Max 5 participants');
            let count = self.participant_count.read();
            self.participants.entry(count).write(name);
            self.participant_count.write(count + 1_u32);
        }

        fn split_bill(ref self: ContractState, total: u128) {
        self.total_amount.write(total);
        let mut remaining = total;
        let mut allocations = ArrayTrait::new();

        // Seed randomness with block timestamp
        let mut seed = get_block_timestamp().into(); // Ensure u128

        let participant_count = self.participant_count.read();

        for i in 0_u32..(participant_count - 1) {
            let rand = seed % 100_u128;
            let share = remaining * rand / 100_u128;
            self.shares.write(i, share);  // Storage write
            allocations.append(share);    // Memory array
            remaining -= share;
            seed = seed / 2_u128;
        }

        // Last participant gets remaining amount
        let last_idx = participant_count - 1;
        self.shares.write(last_idx, remaining);
        allocations.append(remaining);
        
        }

        fn get_allocation(self: @ContractState) ->  Array<(felt252, u128)> {
        let mut result = ArrayTrait::new();
        let count = self.participant_count.read();
        
        for i in 0_u32..count {
            result.append((
                self.participants.read(i),
                self.shares.read(i)
            ));
        }
            result
        }
    }
}
