from web3 import Web3

RPC_URL = "https://ethereum-rpc.publicnode.com"

w3 = Web3(Web3.HTTPProvider(RPC_URL))


def is_connected():
    return w3.is_connected()


def get_latest_block():
    return w3.eth.block_number