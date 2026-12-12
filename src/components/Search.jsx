import React, { PureComponent, createRef } from 'react';
import PropTypes from 'prop-types';
import axios from 'axios';
import SearchResult from './SearchResult';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import { addToList } from '../redux/actions';
import debounce from '../utils/helpers/debounce.js';
import removeDupes from '../utils/helpers/removeDupes.js';
import similar from 'string-similarity';

class Search extends PureComponent {
  state = {
    searchText: '',
    searchResults: [],
    allowResults: false,
  };

  focusInput = createRef();

  onTextChange = async e => {
    this.clearResults();
    await this.setState({ searchText: e.target.value });
    this.handleSearch();
  };

  handleSearch = debounce(async () => {
    const { searchText } = this.state;
    // user search is a local filter — no API call needed
    if (this.props.users) return;
    // prevents function from firing if someone backspaces and the searchText is an empty string
    if (searchText.length) {
      if (searchText.length > 2) {
        const pageNums = [1, 2, 3];
        const results = [];
        for (const num of pageNums) {
          await axios(`/api/movies/search/s/${searchText}/${num}`)
            .then(({ data }) => {
              if (data && data.Search) {
                results.push(...data.Search);
              }
            })
            .catch(console.log);
        }
        results.forEach(result => {
          const match = similar.compareTwoStrings(result.Title.toLowerCase().trim(), searchText.toLowerCase().trim());
          result.match = match;
        });
        const orderedResults = results.sort((a, b) => b.match - a.match);
        const searchResults = removeDupes(orderedResults, 'imdbID');
        this.setState({ searchResults });

      // if searchText.length is 1-2
      } else {
        // /t/ is exact search, use for queries under 3 characters, so movies like 'Pi' can still get a result
        // only returns a single result unfortunately, omdb limitation
        axios(`/api/movies/search/t/${searchText}/1`)
          .then(({ data }) => {
            if (data) {
              this.setState({ searchResults: [data] });
            }
          })
          .catch(console.log);
      }
    }
  }, 300);

  clearResults = () => {
    this.setState(() => ({ searchResults: [] }));
  };

  clearSearchText = () => {
    this.setState(() => ({ searchText: '' }));
  };

  componentWillUnmount() {
    clearTimeout(this.focusTimer);
  }

  handleFocus = (bool, time = 0) => {
    clearTimeout(this.focusTimer);
    this.focusTimer = setTimeout(() => {
      this.setState({ allowResults: bool });
    }, time);
  };

  handleAdd = async movie => {
    const { addToList } = this.props;
    const remappedMovie = {
      title: movie.Title,
      year: movie.Year,
      id: movie.imdbID,
    };

    const added = await addToList(remappedMovie, false);
    if (added && this.focusInput.current) {
      this.focusInput.current.focus();
    }
    this.clearResults();
    this.clearSearchText();
  };

  renderResults = () => {
    const { searchResults, searchText } = this.state;
    const { users } = this.props;

    if (users) {
      const filtered = users.filter(u =>
        u.username.toLowerCase().includes(searchText.toLowerCase())
      );
      if (!filtered.length) return null;
      return (
        <div className='bg-white result-scroll'>
          {filtered.slice(0, 10).map(user => (
            <SearchResult
              user={user}
              key={user._id}
              handleRedirect={u => this.props.history.push(`/profile/${u.username}`)}
            />
          ))}
        </div>
      );
    }

    if (searchResults.length) {
      return (
        <div className='bg-white result-scroll'>
          {searchResults.map(movie => {
            if (!JSON.stringify(movie).includes('Movie not found')) {
              return (
                <SearchResult
                  movie={movie}
                  handleAdd={this.handleAdd}
                  key={movie.imdbID}
                />
              );
            } else {
              return null;
            }
          })}
        </div>
      );
    }
  };

  render() {
    const { marginTopVal, users, itemsCount } = this.props;
    const { searchText, allowResults } = this.state;

    return (
      <div
        className={`${
          itemsCount > 19 ? 'd-none' : 'd-flex'
        } flex-column align-items-center mt-${marginTopVal}`}
      >
        <input
          ref={this.focusInput}
          autoComplete='off'
          autoFocus
          name='searchText'
          className='search-input pl-3 w-100'
          placeholder={
            !users ? 'Search for films...' : "Type a member's name..."
          }
          value={searchText}
          onChange={this.onTextChange}
          onKeyUp={this.onKeyUp}
          onFocus={() => this.handleFocus(true)}
          onBlur={() => this.handleFocus(false, 200)}
        />
        {allowResults && searchText && this.renderResults()}
      </div>
    );
  }
}

Search.propTypes = {
  addToList: PropTypes.func.isRequired,
};

const mapDispatchToProps = dispatch => ({
  addToList: (movie, post) => dispatch(addToList(movie, post)),
});

export default withRouter(connect(null, mapDispatchToProps)(Search));
