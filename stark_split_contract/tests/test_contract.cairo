use starknet::ContractAddress;

use snforge_std_deprecated::{declare, ContractClassTrait, DeclareResultTrait};

use stark_split_contract::IBillSplitterSafeDispatcher;
use stark_split_contract::IBillSplitterSafeDispatcherTrait;
use stark_split_contract::IBillSplitterDispatcher;
use stark_split_contract::IBillSplitterDispatcherTrait;

fn deploy_contract(name: ByteArray) -> ContractAddress {
    let contract = declare(name).unwrap().contract_class();
    let (contract_address, _) = contract.deploy(@ArrayTrait::new()).unwrap();
    contract_address
}

#[test]
#[feature("safe_dispatcher")]
fn test_cannot_split_with_zero_participants() {
    let contract_address = deploy_contract("BillSplitter");
    let safe_dispatcher = IBillSplitterSafeDispatcher { contract_address };

    match safe_dispatcher.split_bill(100) {
        Result::Ok(_) => core::panic_with_felt252('Should have panicked'),
        Result::Err(_) => (),
    };
}


#[test]
fn test_get_allocation_format() {
    let contract_address = deploy_contract("BillSplitter");
    let dispatcher = IBillSplitterDispatcher { contract_address };

    dispatcher.add_participant('Alice');
    dispatcher.add_participant('Bob');
    dispatcher.split_bill(200);

    let allocations = dispatcher.get_allocation();
    
    assert(allocations.len() == 2, 'Wrong number of allocations');

    let first_alloc_ref: @(felt252, u128) = allocations.at(0);
    let (alice_name, alice_share) = *first_alloc_ref;

    let second_alloc_ref: @(felt252, u128) = allocations.at(1);
    let (bob_name, bob_share) = *second_alloc_ref;

    assert(alice_name == 'Alice', 'Wrong name for Alice');
    assert(bob_name == 'Bob', 'Wrong name for Bob');

    // Validate total sum
    let total: u128 = alice_share + bob_share;
    assert(total == 200, 'Total allocation mismatch');
}

#[test]
#[feature("safe_dispatcher")]
fn test_add_participant_limit() {
    let contract_address = deploy_contract("BillSplitter");
    let safe_dispatcher = IBillSplitterSafeDispatcher { contract_address };

    safe_dispatcher.add_participant('Alice').unwrap();
    safe_dispatcher.add_participant('Bob').unwrap();
    safe_dispatcher.add_participant('Charlse').unwrap();
    safe_dispatcher.add_participant('Doe').unwrap();
    safe_dispatcher.add_participant('Emma').unwrap();

    match safe_dispatcher.add_participant('Felix') {
        Result::Ok(_) => core::panic_with_felt252('Should have panicked'),
        Result::Err(panic_data) => {
            // panic_data.at(0) contains the panic message: 'Max 5 participants'
            assert(*panic_data.at(0) == 'Max 5 participants', *panic_data.at(0));
        }
    };
}
